//! Shared SQLite connection and schema.
//!
//! Everything Nebula stores lives in one database inside the app data
//! directory: library folders, indexed games and per-game profiles.

use rusqlite::Connection;
use std::path::PathBuf;
use std::time::{SystemTime, UNIX_EPOCH};
use tauri::{AppHandle, Manager};

pub fn now() -> i64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs() as i64)
        .unwrap_or(0)
}

fn db_path(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("Dossier de données introuvable : {e}"))?;
    std::fs::create_dir_all(&dir).map_err(|e| format!("Création du dossier impossible : {e}"))?;
    Ok(dir.join("nebula.db"))
}

pub fn connect(app: &AppHandle) -> Result<Connection, String> {
    let conn = Connection::open(db_path(app)?).map_err(|e| format!("Base illisible : {e}"))?;
    init_schema(&conn)?;
    Ok(conn)
}

pub(crate) fn init_schema(conn: &Connection) -> Result<(), String> {
    conn.execute_batch(
        "PRAGMA journal_mode = WAL;
         PRAGMA foreign_keys = ON;
         CREATE TABLE IF NOT EXISTS library_roots (
             id       INTEGER PRIMARY KEY AUTOINCREMENT,
             platform TEXT NOT NULL,
             path     TEXT NOT NULL UNIQUE
         );
         CREATE TABLE IF NOT EXISTS games (
             id         INTEGER PRIMARY KEY AUTOINCREMENT,
             platform   TEXT NOT NULL,
             path       TEXT NOT NULL UNIQUE,
             title      TEXT NOT NULL,
             size_bytes INTEGER NOT NULL DEFAULT 0,
             added_at   INTEGER NOT NULL
         );
         CREATE INDEX IF NOT EXISTS idx_games_platform ON games(platform);
         CREATE TABLE IF NOT EXISTS profiles (
             game_id       TEXT PRIMARY KEY,
             settings_json TEXT NOT NULL,
             updated_at    INTEGER NOT NULL
         );
         CREATE TABLE IF NOT EXISTS runner_paths (
             adapter_id TEXT PRIMARY KEY,
             path       TEXT NOT NULL,
             added_at   INTEGER NOT NULL
         );",
    )
    .map_err(|e| format!("Initialisation de la base impossible : {e}"))
}
