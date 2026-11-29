//! Game sessions.
//!
//! A launched emulator is kept alive here so the launcher can tell whether the
//! game is still running, how long it has been running, how it exited, and can
//! stop it. One game at a time, like a console.

use serde::Serialize;
use std::process::Child;
use std::sync::Mutex;
use std::time::Instant;

struct Running {
    child: Child,
    adapter_id: String,
    adapter_name: String,
    game_path: Option<String>,
    started: Instant,
}

#[derive(Default)]
pub struct Sessions(Mutex<Option<Running>>);

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SessionStatus {
    pub running: bool,
    pub adapter_id: String,
    pub adapter_name: String,
    pub game_path: Option<String>,
    pub seconds: u64,
    pub exit_code: Option<i32>,
}

fn idle() -> SessionStatus {
    SessionStatus {
        running: false,
        adapter_id: String::new(),
        adapter_name: String::new(),
        game_path: None,
        seconds: 0,
        exit_code: None,
    }
}

impl Sessions {
    pub fn begin(
        &self,
        child: Child,
        adapter_id: String,
        adapter_name: String,
        game_path: Option<String>,
    ) {
        if let Ok(mut slot) = self.0.lock() {
            *slot = Some(Running {
                child,
                adapter_id,
                adapter_name,
                game_path,
                started: Instant::now(),
            });
        }
    }

    fn status(run: &Running, running: bool, exit_code: Option<i32>) -> SessionStatus {
        SessionStatus {
            running,
            adapter_id: run.adapter_id.clone(),
            adapter_name: run.adapter_name.clone(),
            game_path: run.game_path.clone(),
            seconds: run.started.elapsed().as_secs(),
            exit_code,
        }
    }

    /// Checks the process. Clears the slot once the game has exited, so the
    /// final status (exit code, duration) is reported exactly once.
    pub fn poll(&self) -> Result<SessionStatus, String> {
        let mut slot = self
            .0
            .lock()
            .map_err(|_| "État des parties verrouillé.".to_string())?;

        let Some(run) = slot.as_mut() else {
            return Ok(idle());
        };

        match run.child.try_wait() {
            Ok(Some(status)) => {
                let out = Sessions::status(run, false, status.code());
                *slot = None;
                Ok(out)
            }
            Ok(None) => Ok(Sessions::status(run, true, None)),
            Err(e) => Err(format!("Impossible de lire l’état du jeu : {e}")),
        }
    }

    /// Stops the game and returns its final status.
    pub fn stop(&self) -> Result<SessionStatus, String> {
        let mut slot = self
            .0
            .lock()
            .map_err(|_| "État des parties verrouillé.".to_string())?;

        let Some(run) = slot.as_mut() else {
            return Ok(idle());
        };

        let _ = run.child.kill();
        let code = run.child.wait().ok().and_then(|status| status.code());
        let out = Sessions::status(run, false, code);
        *slot = None;
        Ok(out)
    }
}

#[tauri::command]
pub fn game_status(sessions: tauri::State<'_, Sessions>) -> Result<SessionStatus, String> {
    sessions.poll()
}

#[tauri::command]
pub fn stop_game(sessions: tauri::State<'_, Sessions>) -> Result<SessionStatus, String> {
    sessions.stop()
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::process::Command;
    use std::time::Duration;

    #[cfg(windows)]
    fn sleeper(ms: u32) -> Command {
        let mut cmd = Command::new("cmd");
        cmd.args([
            "/C",
            &format!("ping -n {0} 127.0.0.1 >NUL & exit 3", ms / 500 + 2),
        ]);
        cmd
    }

    #[cfg(not(windows))]
    fn sleeper(ms: u32) -> Command {
        let mut cmd = Command::new("sh");
        cmd.args(["-c", &format!("sleep {}; exit 3", ms as f64 / 1000.0)]);
        cmd
    }

    #[test]
    fn reports_running_then_exit_code_once() {
        let sessions = Sessions::default();
        let child = sleeper(400).spawn().expect("processus de test");
        sessions.begin(child, "xbox-victory".into(), "VIctory".into(), None);

        let running = sessions.poll().expect("statut");
        assert!(running.running);
        assert_eq!(running.adapter_id, "xbox-victory");

        std::thread::sleep(Duration::from_millis(1500));
        let finished = sessions.poll().expect("statut");
        assert!(!finished.running);
        assert_eq!(finished.exit_code, Some(3), "code de sortie");
        assert_eq!(finished.adapter_name, "VIctory");

        let after = sessions.poll().expect("statut");
        assert!(!after.running);
        assert_eq!(after.exit_code, None, "le statut final n’est pas répété");
    }

    #[test]
    fn stops_a_running_game() {
        let sessions = Sessions::default();
        let child = sleeper(4000).spawn().expect("processus de test");
        sessions.begin(child, "rpcs3".into(), "RPCS3".into(), None);

        let stopped = sessions.stop().expect("arrêt");
        assert!(!stopped.running);
        assert!(sessions.poll().expect("statut").exit_code.is_none());
    }
}
