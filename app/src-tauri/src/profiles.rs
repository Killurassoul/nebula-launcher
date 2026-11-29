//! Per-game profiles: runner choice, resolution, upscaler, frame generation,
//! ray tracing, FPS cap and favourite flag.
//!
//! A profile is stored as JSON keyed by the UI game id, so both scanned games
//! (`scan-<n>`) and bundled demo entries keep their settings across restarts.

use crate::db::{connect, now};
use rusqlite::{params, Connection};
use serde::Serialize;
use tauri::AppHandle;

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct GameProfile {
    pub game_id: String,
    pub settings_json: String,
    pub updated_at: i64,
}

#[tauri::command]
pub fn list_profiles(app: AppHandle) -> Result<Vec<GameProfile>, String> {
    let conn = connect(&app)?;
    list_from(&conn)
}

#[tauri::command]
pub fn save_profile(app: AppHandle, game_id: String, settings_json: String) -> Result<(), String> {
    let id = game_id.trim();
    if id.is_empty() {
        return Err("Identifiant de jeu manquant.".into());
    }

    // Reject malformed payloads before they reach the database.
    serde_json::from_str::<serde_json::Value>(&settings_json)
        .map_err(|e| format!("Profil invalide : {e}"))?;

    let conn = connect(&app)?;
    save_into(&conn, id, &settings_json)
}

fn list_from(conn: &Connection) -> Result<Vec<GameProfile>, String> {
    let mut stmt = conn
        .prepare("SELECT game_id, settings_json, updated_at FROM profiles ORDER BY updated_at DESC")
        .map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map([], |r| {
            Ok(GameProfile {
                game_id: r.get(0)?,
                settings_json: r.get(1)?,
                updated_at: r.get(2)?,
            })
        })
        .map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

fn save_into(conn: &Connection, game_id: &str, settings_json: &str) -> Result<(), String> {
    conn.execute(
        "INSERT INTO profiles (game_id, settings_json, updated_at)
         VALUES (?1, ?2, ?3)
         ON CONFLICT(game_id) DO UPDATE SET
             settings_json = excluded.settings_json,
             updated_at    = excluded.updated_at",
        params![game_id, settings_json, now()],
    )
    .map_err(|e| format!("Enregistrement du profil impossible : {e}"))?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::db::init_schema;

    fn memory_db() -> Connection {
        let conn = Connection::open_in_memory().expect("memory db");
        init_schema(&conn).expect("schema");
        conn
    }

    #[test]
    fn saves_updates_and_lists_profiles() {
        let conn = memory_db();
        assert!(list_from(&conn).expect("list").is_empty());

        save_into(&conn, "forza", r#"{"fps":30}"#).expect("insert");
        save_into(&conn, "scan-3", r#"{"fps":60}"#).expect("insert");

        let all = list_from(&conn).expect("list");
        assert_eq!(all.len(), 2);

        // Saving the same game twice replaces the settings instead of appending.
        save_into(&conn, "forza", r#"{"fps":120}"#).expect("update");
        let all = list_from(&conn).expect("list");
        assert_eq!(all.len(), 2);
        let forza = all.iter().find(|p| p.game_id == "forza").expect("forza");
        assert_eq!(forza.settings_json, r#"{"fps":120}"#);
    }
}
