use serde::Serialize;

mod adapters;
mod db;
mod download;
mod hardware;
mod library;
mod profiles;
mod session;

#[derive(Serialize)]
struct Health {
  app: String,
  version: String,
  platform: String,
}

/// Lightweight IPC probe so the UI can detect it is running inside Tauri
/// and show real runtime information instead of browser-only fallbacks.
#[tauri::command]
fn nebula_health() -> Health {
  Health {
    app: "Nebula".into(),
    version: env!("CARGO_PKG_VERSION").into(),
    platform: std::env::consts::OS.into(),
  }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .manage(session::Sessions::default())
    .plugin(tauri_plugin_dialog::init())
    .setup(|app| {
      if cfg!(debug_assertions) {
        app.handle().plugin(
          tauri_plugin_log::Builder::default()
            .level(log::LevelFilter::Info)
            .build(),
        )?;
      }
      Ok(())
    })
    .invoke_handler(tauri::generate_handler![
      nebula_health,
      adapters::list_adapters,
      adapters::launch_game,
      adapters::read_adapter_log,
      adapters::add_runner_path,
      adapters::remove_runner_path,
      download::download_release,
      session::game_status,
      session::stop_game,
      hardware::detect_hardware,
      library::list_library_roots,
      library::add_library_root,
      library::remove_library_root,
      library::list_library_games,
      library::scan_library,
      profiles::list_profiles,
      profiles::save_profile
    ])
    .run(tauri::generate_context!())
    .expect("error while building tauri application");
}
