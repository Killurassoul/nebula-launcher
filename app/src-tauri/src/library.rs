//! Local game library: SQLite storage + recursive folder scanning.
//!
//! Nebula only indexes files the user already owns. It never downloads games,
//! ROMs, BIOS or keys.

use crate::db::{connect, now};
use rusqlite::{params, Connection};
use serde::Serialize;
use std::path::Path;
use tauri::AppHandle;
use walkdir::{DirEntry, WalkDir};

#[derive(Debug, Clone, Serialize)]
pub struct LibraryRoot {
    pub id: i64,
    pub platform: String,
    pub path: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LibraryGame {
    pub id: i64,
    pub title: String,
    pub platform: String,
    pub path: String,
    pub size_bytes: i64,
    pub added_at: i64,
}

#[derive(Debug, Clone, Serialize)]
pub struct ScanResult {
    pub scanned: usize,
    pub total: usize,
    pub roots: usize,
    pub removed: usize,
}

/// File extensions recognized per adapter platform.
fn extensions_for(platform: &str) -> &'static [&'static str] {
    match platform {
        "Xbox Series" => &["iso", "xvc", "msixvc"],
        "Xbox 360" => &["iso", "xex", "god"],
        "Xbox" => &["iso", "xbe"],
        "Nintendo Switch" => &["nsp", "xci", "nca"],
        "PlayStation 3" => &["iso", "pkg", "self", "bin"],
        "PlayStation 2" => &["iso", "bin", "chd", "gz"],
        "PlayStation" => &["bin", "cue", "chd", "iso", "pbp"],
        "PlayStation Portable" => &["iso", "cso", "chd"],
        "PlayStation Vita" => &["vpk", "psvita"],
        "GameCube / Wii" => &["iso", "gcm", "rvz", "wbfs", "wad"],
        "Wii U" => &["wud", "wux", "rpx"],
        "Nintendo 3DS" => &["3ds", "cia", "cci", "cxi"],
        "Nintendo DS" => &["nds"],
        "Nintendo 64" => &["z64", "n64", "v64"],
        "Super Nintendo" => &["sfc", "smc"],
        "NES" => &["nes", "fds"],
        "Mega Drive / Genesis" => &["md", "gen", "sms", "bin"],
        "Saturn / ST-V" => &["cue", "bin", "chd", "iso"],
        "Dreamcast / Naomi" => &["gdi", "cdi", "chd", "cue"],
        "Arcade" => &["zip", "7z"],
        "PC" => &["exe", "lnk", "url"],
        _ => &[],
    }
}

fn is_hidden_or_system(entry: &DirEntry) -> bool {
    let name = entry.file_name().to_string_lossy().to_ascii_lowercase();
    matches!(
        name.as_str(),
        "$recycle.bin"
            | "system volume information"
            | "node_modules"
            | ".git"
            | ".cache"
            | "windows"
            | "programdata"
    )
}

fn clean_title(stem: &str) -> String {
    let mut s = stem.replace(['_', '.'], " ");

    // Strip "(USA)", "[!]", etc.
    for (open, close) in [('(', ')'), ('[', ']')] {
        loop {
            match (s.find(open), s.find(close)) {
                (Some(a), Some(b)) if a < b => s.replace_range(a..=b, " "),
                _ => break,
            }
        }
    }

    let cleaned = s.split_whitespace().collect::<Vec<_>>().join(" ");
    if cleaned.is_empty() {
        stem.to_string()
    } else {
        cleaned
    }
}

#[tauri::command]
pub fn list_library_roots(app: AppHandle) -> Result<Vec<LibraryRoot>, String> {
    let conn = connect(&app)?;
    let mut stmt = conn
        .prepare("SELECT id, platform, path FROM library_roots ORDER BY platform, path")
        .map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map([], |r| {
            Ok(LibraryRoot {
                id: r.get(0)?,
                platform: r.get(1)?,
                path: r.get(2)?,
            })
        })
        .map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn add_library_root(app: AppHandle, platform: String, path: String) -> Result<LibraryRoot, String> {
    let platform = platform.trim().to_string();
    if platform.is_empty() {
        return Err("Plateforme manquante.".into());
    }

    let canonical = std::fs::canonicalize(&path).map_err(|_| format!("Dossier introuvable : {path}"))?;
    if !canonical.is_dir() {
        return Err(format!("Ce n'est pas un dossier : {path}"));
    }
    let display = canonical.display().to_string();

    let conn = connect(&app)?;
    conn.execute(
        "INSERT OR IGNORE INTO library_roots (platform, path) VALUES (?1, ?2)",
        params![platform, display],
    )
    .map_err(|e| e.to_string())?;

    conn.query_row(
        "SELECT id, platform, path FROM library_roots WHERE path = ?1",
        params![display],
        |r| {
            Ok(LibraryRoot {
                id: r.get(0)?,
                platform: r.get(1)?,
                path: r.get(2)?,
            })
        },
    )
    .map_err(|e| e.to_string())
}

#[tauri::command]
pub fn remove_library_root(app: AppHandle, id: i64) -> Result<(), String> {
    let conn = connect(&app)?;
    conn.execute("DELETE FROM library_roots WHERE id = ?1", params![id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn list_library_games(app: AppHandle) -> Result<Vec<LibraryGame>, String> {
    let conn = connect(&app)?;
    let mut stmt = conn
        .prepare("SELECT id, title, platform, path, size_bytes, added_at FROM games ORDER BY title")
        .map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map([], |r| {
            Ok(LibraryGame {
                id: r.get(0)?,
                title: r.get(1)?,
                platform: r.get(2)?,
                path: r.get(3)?,
                size_bytes: r.get(4)?,
                added_at: r.get(5)?,
            })
        })
        .map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn scan_library(app: AppHandle) -> Result<ScanResult, String> {
    let mut conn = connect(&app)?;

    let roots: Vec<LibraryRoot> = {
        let mut stmt = conn
            .prepare("SELECT id, platform, path FROM library_roots")
            .map_err(|e| e.to_string())?;
        let rows = stmt
            .query_map([], |r| {
                Ok(LibraryRoot {
                    id: r.get(0)?,
                    platform: r.get(1)?,
                    path: r.get(2)?,
                })
            })
            .map_err(|e| e.to_string())?;
        rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())?
    };

    scan_into(&mut conn, &roots)
}

/// Indexes `roots` into `conn`, then prunes rows whose file disappeared.
fn scan_into(conn: &mut Connection, roots: &[LibraryRoot]) -> Result<ScanResult, String> {
    let mut scanned = 0usize;
    let timestamp = now();

    let tx = conn.transaction().map_err(|e| e.to_string())?;

    for root in roots {
        let exts = extensions_for(&root.platform);
        if exts.is_empty() {
            continue;
        }

        let walker = WalkDir::new(&root.path)
            .max_depth(8)
            .follow_links(false)
            .into_iter()
            .filter_entry(|e| !is_hidden_or_system(e));

        for entry in walker.filter_map(Result::ok) {
            if !entry.file_type().is_file() {
                continue;
            }
            let path = entry.path();
            let ext = path
                .extension()
                .and_then(|e| e.to_str())
                .unwrap_or("")
                .to_ascii_lowercase();
            if !exts.contains(&ext.as_str()) {
                continue;
            }

            let display = path.display().to_string();
            let size = entry.metadata().map(|m| m.len() as i64).unwrap_or(0);
            let stem = path
                .file_stem()
                .and_then(|s| s.to_str())
                .unwrap_or("Jeu inconnu");
            let title = clean_title(stem);

            tx.execute(
                "INSERT INTO games (platform, path, title, size_bytes, added_at)
                 VALUES (?1, ?2, ?3, ?4, ?5)
                 ON CONFLICT(path) DO UPDATE SET
                     platform = excluded.platform,
                     title = excluded.title,
                     size_bytes = excluded.size_bytes",
                params![root.platform, display, title, size, timestamp],
            )
            .map_err(|e| e.to_string())?;

            scanned += 1;
        }
    }

    tx.commit().map_err(|e| e.to_string())?;

    // Remove entries whose file no longer exists (deleted or moved).
    let mut missing: Vec<i64> = Vec::new();
    {
        let mut stmt = conn
            .prepare("SELECT id, path FROM games")
            .map_err(|e| e.to_string())?;
        let rows = stmt
            .query_map([], |r| Ok((r.get::<_, i64>(0)?, r.get::<_, String>(1)?)))
            .map_err(|e| e.to_string())?;
        for row in rows.flatten() {
            if !Path::new(&row.1).exists() {
                missing.push(row.0);
            }
        }
    }
    for id in &missing {
        conn.execute("DELETE FROM games WHERE id = ?1", params![id])
            .map_err(|e| e.to_string())?;
    }

    let total: i64 = conn
        .query_row("SELECT COUNT(*) FROM games", [], |r| r.get(0))
        .map_err(|e| e.to_string())?;

    Ok(ScanResult {
        scanned,
        total: total as usize,
        roots: roots.len(),
        removed: missing.len(),
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::db::init_schema;

    #[test]
    fn cleans_common_rom_names() {
        assert_eq!(clean_title("Zelda - Tears of the Kingdom (USA) [!]"), "Zelda - Tears of the Kingdom");
        assert_eq!(clean_title("Super_Mario_64"), "Super Mario 64");
        assert_eq!(clean_title("Final Fantasy VII (Disc 1)"), "Final Fantasy VII");
    }

    #[test]
    fn maps_extensions_per_platform() {
        assert!(extensions_for("Nintendo Switch").contains(&"nsp"));
        assert!(extensions_for("PlayStation 2").contains(&"iso"));
        assert!(extensions_for("NES").contains(&"nes"));
        assert!(extensions_for("Plateforme inconnue").is_empty());
    }

    #[test]
    fn scans_files_cleans_titles_and_prunes_missing() {
        let dir = std::env::temp_dir().join(format!("nebula-scan-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(dir.join("sub")).expect("create temp dir");

        std::fs::write(dir.join("Zelda - Tears of the Kingdom (USA) [!].nsp"), b"x").expect("write");
        std::fs::write(dir.join("sub").join("Super_Mario_64.nsp"), b"xx").expect("write");
        std::fs::write(dir.join("notes.txt"), b"x").expect("write");

        let mut conn = Connection::open_in_memory().expect("memory db");
        init_schema(&conn).expect("schema");

        let roots = vec![LibraryRoot {
            id: 1,
            platform: "Nintendo Switch".to_string(),
            path: dir.display().to_string(),
        }];

        let first = scan_into(&mut conn, &roots).expect("first scan");
        assert_eq!(first.scanned, 2);
        assert_eq!(first.total, 2);
        assert_eq!(first.removed, 0);

        {
            let mut stmt = conn.prepare("SELECT title FROM games ORDER BY title").expect("prepare");
            let titles: Vec<String> = stmt
                .query_map([], |r| r.get::<_, String>(0))
                .expect("query")
                .flatten()
                .collect();
            assert_eq!(titles, vec!["Super Mario 64", "Zelda - Tears of the Kingdom"]);
        }

        std::fs::remove_file(dir.join("sub").join("Super_Mario_64.nsp")).expect("remove");
        let second = scan_into(&mut conn, &roots).expect("second scan");
        assert_eq!(second.total, 1);
        assert_eq!(second.removed, 1);

        let _ = std::fs::remove_dir_all(&dir);
    }
}
