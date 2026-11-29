//! Téléchargement direct d'une release GitHub, puis extraction.
//!
//! On ne devine jamais un nom de fichier versionné : on interroge l'API
//! publique de GitHub, on prend la dernière release et le premier fichier dont
//! le nom correspond au motif demandé (`.zip`, `.exe` ou `.7z`). Le fichier
//! atterrit dans `%APPDATA%\app.nebula.launcher\downloads\<fichier>\`.

use std::fs;
use std::io::Read;
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager};

const UA: &str = "Nebula-launcher/0.1";

#[derive(Debug, Clone, Deserialize)]
pub struct Asset {
    pub name: String,
    pub browser_download_url: String,
}

#[derive(Debug, Deserialize)]
pub struct Release {
    #[serde(default)]
    pub tag_name: Option<String>,
    #[serde(default)]
    pub assets: Vec<Asset>,
}

#[derive(Debug, Serialize, Clone)]
pub struct DownloadResult {
    pub asset: String,
    pub file: String,
    pub folder: String,
    pub bytes: u64,
    pub extracted: bool,
    pub tag: Option<String>,
}

fn is_downloadable(name: &str) -> bool {
    let lower = name.to_lowercase();
    lower.ends_with(".zip") || lower.ends_with(".exe") || lower.ends_with(".7z")
}

/// First asset whose name contains `pattern`, restricted to real archives.
fn choose_asset<'a>(assets: &'a [Asset], pattern: &str) -> Option<&'a Asset> {
    let needle = pattern.to_lowercase();
    assets
        .iter()
        .find(|asset| is_downloadable(&asset.name) && asset.name.to_lowercase().contains(&needle))
}

/// A repo slug is `owner/name`; refuse anything that could escape the API path.
fn valid_repo(repo: &str) -> bool {
    let parts: Vec<&str> = repo.split('/').collect();
    parts.len() == 2
        && parts.iter().all(|part| {
            !part.is_empty()
                && *part != "."
                && *part != ".."
                && part
                    .chars()
                    .all(|c| c.is_ascii_alphanumeric() || matches!(c, '-' | '_' | '.'))
        })
}

fn fetch_release(repo: &str) -> Result<Release, String> {
    let url = format!("https://api.github.com/repos/{repo}/releases/latest");
    let response = ureq::get(&url)
        .set("User-Agent", UA)
        .set("Accept", "application/vnd.github+json")
        .call()
        .map_err(|e| format!("GitHub n’a pas répondu ({e}). Vérifie ta connexion."))?;
    let mut body = String::new();
    response
        .into_reader()
        .read_to_string(&mut body)
        .map_err(|e| format!("Réponse GitHub illisible : {e}"))?;
    serde_json::from_str::<Release>(&body).map_err(|e| format!("Réponse GitHub illisible : {e}"))
}

fn extract_zip(archive: &Path, out: &Path) -> Result<(), String> {
    let file = fs::File::open(archive).map_err(|e| format!("Archive illisible : {e}"))?;
    let mut zip = zip::ZipArchive::new(file).map_err(|e| format!("Archive ZIP invalide : {e}"))?;
    for index in 0..zip.len() {
        let mut entry = zip
            .by_index(index)
            .map_err(|e| format!("Entrée ZIP illisible : {e}"))?;
        let name = entry
            .enclosed_name()
            .ok_or_else(|| "Archive refusée : chemin suspect.".to_string())?
            .to_path_buf();
        let dest = out.join(name);
        if entry.is_dir() {
            fs::create_dir_all(&dest).map_err(|e| format!("Dossier impossible : {e}"))?;
            continue;
        }
        if let Some(parent) = dest.parent() {
            fs::create_dir_all(parent).map_err(|e| format!("Dossier impossible : {e}"))?;
        }
        let mut target = fs::File::create(&dest).map_err(|e| format!("Fichier impossible : {e}"))?;
        std::io::copy(&mut entry, &mut target).map_err(|e| format!("Extraction échouée : {e}"))?;
    }
    Ok(())
}

fn stem(name: &str) -> String {
    let cleaned: String = name
        .chars()
        .map(|c| if c.is_ascii_alphanumeric() || c == '.' || c == '-' || c == '_' { c } else { '_' })
        .collect();
    cleaned
        .trim_end_matches(".zip")
        .trim_end_matches(".7z")
        .trim_end_matches(".exe")
        .to_string()
}

fn downloads_root(app: &AppHandle) -> Result<PathBuf, String> {
    app.path()
        .app_data_dir()
        .map(|dir| dir.join("downloads"))
        .map_err(|e| format!("Dossier de données introuvable : {e}"))
}

fn fetch_bytes(url: &str) -> Result<Vec<u8>, String> {
    let response = ureq::get(url)
        .set("User-Agent", UA)
        .call()
        .map_err(|e| format!("Téléchargement impossible ({e})."))?;
    let mut buffer = Vec::new();
    response
        .into_reader()
        .read_to_end(&mut buffer)
        .map_err(|e| format!("Téléchargement interrompu : {e}"))?;
    Ok(buffer)
}

/// Downloads the Windows archive of a repo's latest release and extracts it.
#[tauri::command]
pub fn download_release(
    app: AppHandle,
    repo: String,
    pattern: String,
) -> Result<DownloadResult, String> {
    if !valid_repo(&repo) {
        return Err(format!("Dépôt invalide : {repo}"));
    }

    let release = fetch_release(&repo)?;
    let asset = choose_asset(&release.assets, &pattern).cloned().ok_or_else(|| {
        format!("Aucun fichier « {pattern} » dans la dernière release de {repo}.")
    })?;

    let folder = downloads_root(&app)?.join(stem(&asset.name));
    fs::create_dir_all(&folder).map_err(|e| format!("Dossier de téléchargement impossible : {e}"))?;

    let file = folder.join(&asset.name);
    let bytes = fetch_bytes(&asset.browser_download_url)?;
    if bytes.is_empty() {
        return Err("Le fichier téléchargé est vide.".into());
    }
    fs::write(&file, &bytes).map_err(|e| format!("Écriture impossible : {e}"))?;

    let lower = asset.name.to_lowercase();
    let extracted = if lower.ends_with(".zip") {
        let out = folder.join("app");
        fs::create_dir_all(&out).map_err(|e| format!("Dossier impossible : {e}"))?;
        extract_zip(&file, &out)?;
        true
    } else {
        false
    };

    Ok(DownloadResult {
        asset: asset.name,
        file: file.display().to_string(),
        folder: if extracted {
            folder.join("app").display().to_string()
        } else {
            folder.display().to_string()
        },
        bytes: bytes.len() as u64,
        extracted,
        tag: release.tag_name,
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::Write;

    fn asset(name: &str) -> Asset {
        Asset {
            name: name.into(),
            browser_download_url: format!("https://example.invalid/{name}"),
        }
    }

    #[test]
    fn picks_the_matching_windows_archive() {
        let assets = vec![
            asset("xenia_edge_20261128.1_linux.AppImage"),
            asset("xenia_edge_20261128.1_macos.dmg"),
            asset("xenia_edge_20261128.1_windows.zip"),
        ];
        let picked = choose_asset(&assets, "windows").expect("une archive Windows");
        assert_eq!(picked.name, "xenia_edge_20261128.1_windows.zip");
    }

    #[test]
    fn ignores_assets_without_a_real_archive() {
        let assets = vec![asset("checksums.txt"), asset("notes.md")];
        assert!(choose_asset(&assets, "").is_none());
    }

    #[test]
    fn refuses_repos_that_are_not_owner_name() {
        assert!(!valid_repo("../../etc"));
        assert!(!valid_repo("no-slash"));
        assert!(valid_repo("has207/xenia-edge"));
    }

    /// Real network check, skipped by default:
    /// `cargo test --lib -- --ignored`.
    #[test]
    #[ignore]
    fn reaches_github_and_downloads_the_windows_build() {
        let release = fetch_release("has207/xenia-edge").expect("release GitHub");
        let asset = choose_asset(&release.assets, "windows").expect("archive Windows");
        let bytes = fetch_bytes(&asset.browser_download_url).expect("téléchargement");
        assert!(
            bytes.len() > 1_000_000,
            "archive suspecte : {} octets",
            bytes.len()
        );
    }

    #[test]
    fn extracts_a_zip_into_the_target_folder() {
        let root = std::env::temp_dir().join(format!("nebula-zip-{}", std::process::id()));
        let _ = fs::remove_dir_all(&root);
        fs::create_dir_all(&root).expect("dossier temporaire");

        let archive = root.join("test.zip");
        {
            let file = fs::File::create(&archive).expect("archive");
            let mut writer = zip::ZipWriter::new(file);
            writer
                .start_file("dossier/hello.txt", zip::write::SimpleFileOptions::default())
                .expect("entrée");
            writer.write_all(b"bonjour").expect("écriture");
            writer.finish().expect("archive fermée");
        }

        let out = root.join("out");
        fs::create_dir_all(&out).expect("sortie");
        extract_zip(&archive, &out).expect("extraction");
        assert_eq!(
            fs::read_to_string(out.join("dossier").join("hello.txt")).expect("lu"),
            "bonjour"
        );

        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn keeps_file_names_but_strips_the_archive_extension() {
        assert_eq!(stem("Kelvaroq-0.2.0-windows-x64.zip"), "Kelvaroq-0.2.0-windows-x64");
        assert_eq!(stem("victory.exe"), "victory");
        assert_eq!(stem("a/b:c.zip"), "a_b_c");
    }
}
