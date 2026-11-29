//! Adapter discovery and safe process launching.
//!
//! Adapters are small JSON descriptors of an emulator or compatibility layer.
//! Nebula never ships games, ROMs, BIOS files or keys: an adapter only knows
//! how to find and start a runner the user already installed.

use crate::db::{connect, now};
use crate::session::Sessions;
use rusqlite::params;
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use tauri::{AppHandle, Manager};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Adapter {
    pub id: String,
    pub name: String,
    pub platform: String,
    pub kind: String,
    #[serde(default)]
    pub homepage: Option<String>,
    #[serde(default)]
    pub detect: Detect,
    pub launch: Launch,
    #[serde(default)]
    pub profiles: BTreeMap<String, Profile>,
    #[serde(default)]
    pub log: LogSpec,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct Detect {
    #[serde(default)]
    pub paths: Vec<String>,
    #[serde(default)]
    pub executables: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Launch {
    pub executable: String,
    #[serde(default)]
    pub args: Vec<String>,
    #[serde(default)]
    pub working_dir: Option<String>,
    #[serde(default)]
    pub env: BTreeMap<String, String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Profile {
    #[serde(default)]
    pub label: String,
    #[serde(default)]
    pub args: Vec<String>,
    #[serde(default)]
    pub env: BTreeMap<String, String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LogSpec {
    #[serde(default)]
    pub file: Option<String>,
    #[serde(default = "default_tail")]
    pub tail: usize,
}

impl Default for LogSpec {
    fn default() -> Self {
        Self {
            file: None,
            tail: default_tail(),
        }
    }
}

fn default_tail() -> usize {
    200
}

/// Public, UI-friendly view of an adapter plus its detection result.
#[derive(Debug, Clone, Serialize)]
pub struct AdapterStatus {
    pub id: String,
    pub name: String,
    pub platform: String,
    pub kind: String,
    pub homepage: Option<String>,
    pub installed: bool,
    pub install_dir: Option<String>,
    pub executable: Option<String>,
    pub log_file: Option<String>,
    pub profiles: Vec<String>,
    /// Folder registered by the user for this runner, if any.
    pub custom_path: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
pub struct LaunchResult {
    pub pid: u32,
    pub executable: String,
    pub args: Vec<String>,
}

/// Expand `%VAR%` on Windows and `$VAR`/`~` on other platforms.
fn expand(input: &str) -> PathBuf {
    let mut out = String::with_capacity(input.len());
    let mut chars = input.chars().peekable();

    while let Some(c) = chars.next() {
        if c == '%' {
            let mut name = String::new();
            let mut closed = false;
            for c2 in chars.by_ref() {
                if c2 == '%' {
                    closed = true;
                    break;
                }
                name.push(c2);
            }
            if closed {
                out.push_str(&std::env::var(&name).unwrap_or_default());
            } else {
                out.push('%');
                out.push_str(&name);
            }
        } else {
            out.push(c);
        }
    }

    let expanded = if let Some(rest) = out.strip_prefix("~/") {
        match dirs_home() {
            Some(home) => home.join(rest).display().to_string(),
            None => out,
        }
    } else {
        out
    };

    PathBuf::from(expanded)
}

fn dirs_home() -> Option<PathBuf> {
    std::env::var_os("USERPROFILE")
        .or_else(|| std::env::var_os("HOME"))
        .map(PathBuf::from)
}

fn adapter_dirs(app: &AppHandle) -> Vec<PathBuf> {
    let mut dirs = Vec::new();

    // 1. Bundled adapters (resources) — highest priority, read-only.
    if let Ok(res) = app.path().resource_dir() {
        dirs.push(res.join("adapters"));
    }

    // 2. User adapters in the app data directory.
    if let Ok(data) = app.path().app_data_dir() {
        dirs.push(data.join("adapters"));
    }

    // 3. Dev fallback: the repository folder next to the Rust crate.
    #[cfg(debug_assertions)]
    dirs.push(PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("adapters"));

    dirs
}

fn load_all(app: &AppHandle) -> Vec<Adapter> {
    let mut adapters: Vec<Adapter> = Vec::new();

    for dir in adapter_dirs(app) {
        let Ok(entries) = std::fs::read_dir(&dir) else {
            continue;
        };
        for entry in entries.flatten() {
            let path = entry.path();
            if path.extension().and_then(|e| e.to_str()) != Some("json") {
                continue;
            }
            let Ok(text) = std::fs::read_to_string(&path) else {
                continue;
            };
            match serde_json::from_str::<Adapter>(&text) {
                Ok(adapter) => {
                    // First definition wins, so bundled adapters cannot be shadowed.
                    if !adapters.iter().any(|a| a.id == adapter.id) {
                        adapters.push(adapter);
                    }
                }
                Err(err) => {
                    log::warn!("adaptateur invalide {}: {err}", path.display());
                }
            }
        }
    }

    adapters
}

fn executables_of(adapter: &Adapter) -> Vec<String> {
    if adapter.detect.executables.is_empty() {
        vec![adapter.launch.executable.clone()]
    } else {
        adapter.detect.executables.clone()
    }
}

/// Looks for a known executable in `dir`, then one level of sub-folders.
fn locate_at(dir: &Path, executables: &[String]) -> Option<(PathBuf, PathBuf)> {
    for exe in executables {
        let candidate = dir.join(exe);
        if candidate.is_file() {
            return Some((dir.to_path_buf(), candidate));
        }
    }

    let entries = std::fs::read_dir(dir).ok()?;
    for entry in entries.flatten() {
        let path = entry.path();
        if !path.is_dir() {
            continue;
        }
        for exe in executables {
            let candidate = path.join(exe);
            if candidate.is_file() {
                return Some((path, candidate));
            }
        }
    }

    None
}

/// Return the first install directory that actually contains an executable:
/// the folder the user registered first, then the adapter's known paths.
fn locate(adapter: &Adapter, custom: Option<&Path>) -> Option<(PathBuf, PathBuf)> {
    let executables = executables_of(adapter);

    if let Some(path) = custom {
        if path.is_file() {
            if let Some(parent) = path.parent() {
                return Some((parent.to_path_buf(), path.to_path_buf()));
            }
        } else if path.is_dir() {
            if let Some(found) = locate_at(path, &executables) {
                return Some(found);
            }
        }
    }

    for raw in &adapter.detect.paths {
        let dir = expand(raw);
        if dir.is_dir() {
            if let Some(found) = locate_at(&dir, &executables) {
                return Some(found);
            }
        }
    }

    // Last resort: look one level inside the usual "emulators" folders, so an
    // install in D:\Emulators\Dolphin-x64 is still found without the user
    // having to pick the folder by hand.
    for root in guess_roots() {
        let Ok(entries) = std::fs::read_dir(&root) else {
            continue;
        };
        for entry in entries.flatten() {
            let dir = entry.path();
            if !dir.is_dir() {
                continue;
            }
            for exe in &executables {
                let candidate = dir.join(exe);
                if candidate.is_file() {
                    return Some((dir.clone(), candidate));
                }
            }
        }
    }

    None
}

/// Folders users commonly install emulators into.
fn guess_roots() -> Vec<PathBuf> {
    let mut roots = Vec::new();

    for var in ["USERPROFILE", "LOCALAPPDATA"] {
        if let Ok(base) = std::env::var(var) {
            for name in ["Emulators", "Emulateurs", "Games", "Programs"] {
                roots.push(PathBuf::from(&base).join(name));
            }
        }
    }

    for drive in ["C:", "D:", "E:"] {
        for name in ["Emulators", "Emulateurs", "Tools"] {
            roots.push(PathBuf::from(format!("{drive}\\{name}")));
        }
    }

    roots
}

/// Paths registered by the user, keyed by adapter id.
fn custom_paths(app: &AppHandle) -> BTreeMap<String, PathBuf> {
    let mut paths = BTreeMap::new();
    let Ok(conn) = connect(app) else {
        return paths;
    };
    let Ok(mut stmt) = conn.prepare("SELECT adapter_id, path FROM runner_paths") else {
        return paths;
    };
    if let Ok(rows) = stmt.query_map([], |r| Ok((r.get::<_, String>(0)?, r.get::<_, String>(1)?))) {
        for (id, path) in rows.flatten() {
            paths.insert(id, PathBuf::from(path));
        }
    }
    paths
}

fn custom_path(app: &AppHandle, adapter_id: &str) -> Option<PathBuf> {
    custom_paths(app).remove(adapter_id)
}

/// `canonicalize` on Windows prefixes paths with `\\?\`; keep them readable.
fn pretty(path: &Path) -> String {
    let text = path.display().to_string();
    text.strip_prefix(r"\\?\").map(str::to_string).unwrap_or(text)
}

fn resolve_log(adapter: &Adapter, install_dir: Option<&Path>) -> Option<PathBuf> {
    let file = adapter.log.file.as_ref()?;
    let candidate = expand(file);

    if candidate.is_absolute() {
        return candidate.is_file().then_some(candidate);
    }

    if let Some(dir) = install_dir {
        let joined = dir.join(&candidate);
        if joined.is_file() {
            return Some(joined);
        }
    }

    None
}

fn status(adapter: &Adapter, custom: Option<&Path>) -> AdapterStatus {
    let located = locate(adapter, custom);
    let install_dir = located.as_ref().map(|(dir, _)| dir.clone());
    let executable = located.as_ref().map(|(_, exe)| exe.clone());
    let log_file = resolve_log(adapter, install_dir.as_deref());

    AdapterStatus {
        id: adapter.id.clone(),
        name: adapter.name.clone(),
        platform: adapter.platform.clone(),
        kind: adapter.kind.clone(),
        homepage: adapter.homepage.clone(),
        installed: located.is_some(),
        install_dir: install_dir.as_deref().map(pretty),
        executable: executable.as_deref().map(pretty),
        log_file: log_file.as_deref().map(pretty),
        profiles: adapter.profiles.keys().cloned().collect(),
        custom_path: custom.map(pretty),
    }
}

fn substitute(value: &str, game_path: Option<&str>, profile: Option<&str>, install_dir: &Path) -> String {
    value
        .replace("{game_path}", game_path.unwrap_or(""))
        .replace("{profile}", profile.unwrap_or(""))
        .replace("{install_dir}", &install_dir.display().to_string())
}

#[tauri::command]
pub fn list_adapters(app: AppHandle) -> Vec<AdapterStatus> {
    let custom = custom_paths(&app);
    load_all(&app)
        .iter()
        .map(|adapter| status(adapter, custom.get(&adapter.id).map(PathBuf::as_path)))
        .collect()
}

#[tauri::command]
pub fn launch_game(
    app: AppHandle,
    sessions: tauri::State<'_, Sessions>,
    adapter_id: String,
    game_path: Option<String>,
    profile: Option<String>,
) -> Result<LaunchResult, String> {
    let adapters = load_all(&app);
    let adapter = adapters
        .iter()
        .find(|a| a.id == adapter_id)
        .ok_or_else(|| format!("Adaptateur inconnu : {adapter_id}"))?;

    let custom = custom_path(&app, &adapter.id);
    let (install_dir, executable) = locate(adapter, custom.as_deref())
        .ok_or_else(|| format!("{} introuvable sur ce PC.", adapter.name))?;

    let mut cmd = Command::new(&executable);
    cmd.current_dir(&install_dir);
    cmd.stdin(Stdio::null());
    cmd.stdout(Stdio::null());
    cmd.stderr(Stdio::null());

    for (key, value) in &adapter.launch.env {
        cmd.env(key, value);
    }

    let mut args: Vec<String> = adapter
        .launch
        .args
        .iter()
        .map(|a| substitute(a, game_path.as_deref(), profile.as_deref(), &install_dir))
        .collect();

    if let Some(profile_id) = profile.as_deref() {
        if let Some(profile) = adapter.profiles.get(profile_id) {
            args.extend(profile.args.iter().map(|a| {
                substitute(a, game_path.as_deref(), Some(profile_id), &install_dir)
            }));
            for (key, value) in &profile.env {
                cmd.env(key, value);
            }
        }
    }

    // Drop empty placeholder arguments such as a missing --game value.
    args.retain(|a| !a.is_empty());
    cmd.args(&args);

    let child = cmd
        .spawn()
        .map_err(|e| format!("Échec du lancement de {} : {e}", executable.display()))?;

    let pid = child.id();
    sessions.begin(
        child,
        adapter.id.clone(),
        adapter.name.clone(),
        game_path.clone(),
    );

    Ok(LaunchResult {
        pid,
        executable: pretty(&executable),
        args,
    })
}

#[tauri::command]
pub fn read_adapter_log(
    app: AppHandle,
    adapter_id: String,
    lines: Option<usize>,
) -> Result<Vec<String>, String> {
    let adapters = load_all(&app);
    let adapter = adapters
        .iter()
        .find(|a| a.id == adapter_id)
        .ok_or_else(|| format!("Adaptateur inconnu : {adapter_id}"))?;

    let custom = custom_path(&app, &adapter.id);
    let install_dir = locate(adapter, custom.as_deref()).map(|(dir, _)| dir);
    let log_path = resolve_log(adapter, install_dir.as_deref())
        .ok_or_else(|| format!("Aucun fichier de log pour {}.", adapter.name))?;

    let content = std::fs::read_to_string(&log_path)
        .map_err(|e| format!("Lecture de {} impossible : {e}", log_path.display()))?;

    let limit = lines.unwrap_or(adapter.log.tail).clamp(1, 5_000);
    let all: Vec<&str> = content.lines().collect();
    let start = all.len().saturating_sub(limit);

    Ok(all[start..].iter().map(|l| (*l).to_string()).collect())
}

/// Registers a folder (or executable) the user points at, which activates a
/// runner installed outside the adapter's known paths.
#[tauri::command]
pub fn add_runner_path(
    app: AppHandle,
    adapter_id: String,
    path: String,
) -> Result<AdapterStatus, String> {
    let adapters = load_all(&app);
    let adapter = adapters
        .iter()
        .find(|a| a.id == adapter_id)
        .ok_or_else(|| format!("Adaptateur inconnu : {adapter_id}"))?;

    let canonical = std::fs::canonicalize(&path).map_err(|_| format!("Chemin introuvable : {path}"))?;
    if locate(adapter, Some(&canonical)).is_none() {
        let expected = executables_of(adapter).join(", ");
        return Err(format!(
            "Aucun exécutable reconnu dans ce dossier (attendu : {expected})."
        ));
    }

    let stored = pretty(&canonical);
    let conn = connect(&app)?;
    conn.execute(
        "INSERT INTO runner_paths (adapter_id, path, added_at) VALUES (?1, ?2, ?3)
         ON CONFLICT(adapter_id) DO UPDATE SET path = excluded.path, added_at = excluded.added_at",
        params![adapter.id, stored, now()],
    )
    .map_err(|e| format!("Enregistrement du dossier impossible : {e}"))?;

    Ok(status(adapter, Some(&canonical)))
}

#[tauri::command]
pub fn remove_runner_path(app: AppHandle, adapter_id: String) -> Result<AdapterStatus, String> {
    let adapters = load_all(&app);
    let adapter = adapters
        .iter()
        .find(|a| a.id == adapter_id)
        .ok_or_else(|| format!("Adaptateur inconnu : {adapter_id}"))?;

    let conn = connect(&app)?;
    conn.execute("DELETE FROM runner_paths WHERE adapter_id = ?1", params![adapter_id])
        .map_err(|e| format!("Suppression impossible : {e}"))?;

    Ok(status(adapter, None))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn bundled_adapters_parse() {
        let dir = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("adapters");
        let mut count = 0;

        for entry in std::fs::read_dir(&dir).expect("dossier adapters lisible") {
            let path = entry.expect("entrée lisible").path();
            if path.extension().and_then(|e| e.to_str()) != Some("json") {
                continue;
            }
            let text = std::fs::read_to_string(&path).expect("fichier lisible");
            let adapter: Adapter = serde_json::from_str(&text)
                .unwrap_or_else(|e| panic!("{} invalide : {e}", path.display()));

            assert!(!adapter.id.is_empty(), "{} sans id", path.display());
            assert!(!adapter.name.is_empty(), "{} sans nom", path.display());
            assert!(
                !adapter.detect.executables.is_empty(),
                "{} sans exécutable",
                path.display()
            );
            count += 1;
        }

        assert!(count >= 6, "attendu au moins 6 adaptateurs, trouvé {count}");
    }

    #[test]
    fn expands_windows_style_vars() {
        // SAFETY: test-only variable with a unique name; no other test reads it.
        unsafe {
            std::env::set_var("NEBULA_TEST_VAR", "hello");
        }
        let expanded = expand("%NEBULA_TEST_VAR%\\sub");
        assert!(
            expanded.display().to_string().contains("hello"),
            "expansion échouée : {}",
            expanded.display()
        );
    }

    #[test]
    fn substitute_fills_placeholders() {
        let dir = Path::new("C:\\Games");
        let out = substitute("{install_dir}\\{profile}-{game_path}", Some("g.iso"), Some("s"), dir);
        assert_eq!(out, "C:\\Games\\s-g.iso");
    }

    #[test]
    fn locates_executable_in_a_folder_or_its_child() {
        let root = std::env::temp_dir().join(format!("nebula-locate-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&root);
        std::fs::create_dir_all(root.join("bin")).expect("dossier temporaire");

        let exe = if cfg!(windows) { "dolphin.exe" } else { "dolphin" };
        std::fs::write(root.join("bin").join(exe), b"x").expect("écriture");
        let executables = vec![exe.to_string()];

        let found = locate_at(&root, &executables).expect("trouvé dans un sous-dossier");
        assert_eq!(found.1, root.join("bin").join(exe));
        assert!(locate_at(&root.join("bin"), &executables).is_some());
        assert!(locate_at(&root.join("vide"), &executables).is_none());

        let _ = std::fs::remove_dir_all(&root);
    }
}
