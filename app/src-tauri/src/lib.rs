//! Coque native minimale : lance le moteur Python (sidecar PyInstaller),
//! transmet son adresse et son jeton à l'interface, l'arrête à la fermeture.
//! Volontairement court : toute la logique métier vit dans le moteur Python
//! et dans l'interface React.

use std::sync::Mutex;
use std::time::Instant;

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Emitter, Manager, RunEvent};
use tauri_plugin_shell::process::{CommandChild, CommandEvent};
use tauri_plugin_shell::ShellExt;

const READY_PREFIX: &str = "OLB_ENGINE_READY ";
const MAX_LOG_LINES: usize = 200;

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
struct EngineInfo {
    url: String,
    token: String,
    port: u16,
    pid: u32,
    version: String,
    mode: String,
    startup_ms_wall: Option<u128>,
    startup_ms_python: Option<u64>,
}

#[derive(Deserialize)]
struct ReadyLine {
    port: u16,
    pid: u32,
    version: String,
    startup_ms: Option<u64>,
}

#[derive(Default)]
struct EngineState {
    info: Mutex<Option<EngineInfo>>,
    error: Mutex<Option<String>>,
    child: Mutex<Option<CommandChild>>,
    logs: Mutex<Vec<String>>,
}

/// Renvoie les informations du moteur quand il est prêt, `None` sinon,
/// ou une erreur si le moteur n'a pas pu démarrer ou s'est arrêté.
#[tauri::command]
fn engine_info(state: tauri::State<'_, EngineState>) -> Result<Option<EngineInfo>, String> {
    if let Some(err) = state.error.lock().unwrap().clone() {
        let logs = state.logs.lock().unwrap();
        let tail: Vec<&String> = logs.iter().rev().take(15).collect::<Vec<_>>().into_iter().rev().collect();
        return Err(format!("{err}\n--- journal du moteur ---\n{}", tail.iter().map(|s| s.as_str()).collect::<Vec<_>>().join("\n")));
    }
    Ok(state.info.lock().unwrap().clone())
}

#[tauri::command]
fn platform_info() -> serde_json::Value {
    serde_json::json!({
        "os": std::env::consts::OS,
        "arch": std::env::consts::ARCH,
        "tauriVersion": tauri::VERSION,
        "webviewVersion": tauri::webview_version().ok(),
    })
}

/// Mode « test automatique » (intégration continue ou poste de test) :
/// OLB_SPIKE_AUTOTEST=<chemin vidéo> lance la batterie dès l'ouverture,
/// enregistre le rapport puis ferme l'application.
#[derive(Serialize)]
struct AutotestConfig {
    video: String,
    clock: Option<String>,
}

#[tauri::command]
fn autotest_config() -> Option<AutotestConfig> {
    std::env::var("OLB_SPIKE_AUTOTEST").ok().filter(|v| !v.is_empty()).map(|video| AutotestConfig {
        video,
        clock: std::env::var("OLB_SPIKE_AUTOTEST_CLOCK").ok(),
    })
}

#[tauri::command]
fn autotest_finish(app: AppHandle, report_path: Option<String>, error: Option<String>) {
    match (&report_path, &error) {
        (Some(p), _) => println!("OLB_AUTOTEST_REPORT {p}"),
        (_, Some(e)) => eprintln!("OLB_AUTOTEST_ERROR {e}"),
        _ => {}
    }
    stop_engine(&app);
    app.exit(if error.is_some() { 1 } else { 0 });
}

fn push_log(app: &AppHandle, line: String) {
    let state = app.state::<EngineState>();
    let mut logs = state.logs.lock().unwrap();
    if logs.len() >= MAX_LOG_LINES {
        logs.remove(0);
    }
    logs.push(line);
}

fn spawn_engine(app: &AppHandle) -> Result<(), String> {
    let state = app.state::<EngineState>();

    // Mode développement : moteur lancé à la main (python -m olb_engine ...).
    if let (Ok(url), Ok(token)) = (std::env::var("OLB_ENGINE_URL"), std::env::var("OLB_ENGINE_TOKEN")) {
        let port = url.rsplit(':').next().and_then(|p| p.trim_end_matches('/').parse().ok()).unwrap_or(0);
        *state.info.lock().unwrap() = Some(EngineInfo {
            url,
            token,
            port,
            pid: 0,
            version: "externe".into(),
            mode: "external".into(),
            startup_ms_wall: None,
            startup_ms_python: None,
        });
        return Ok(());
    }

    let token = uuid::Uuid::new_v4().simple().to_string();
    let started = Instant::now();
    let (mut rx, child) = app
        .shell()
        .sidecar("olb-engine")
        .map_err(|e| format!("sidecar introuvable : {e}"))?
        .args(["--port", "0", "--token", &token, "--exit-on-stdin-eof"])
        .spawn()
        .map_err(|e| format!("lancement du moteur impossible : {e}"))?;
    *state.child.lock().unwrap() = Some(child);

    let app = app.clone();
    tauri::async_runtime::spawn(async move {
        while let Some(event) = rx.recv().await {
            match event {
                CommandEvent::Stdout(bytes) => {
                    let line = String::from_utf8_lossy(&bytes).trim().to_string();
                    if let Some(json) = line.strip_prefix(READY_PREFIX) {
                        match serde_json::from_str::<ReadyLine>(json) {
                            Ok(ready) => {
                                let info = EngineInfo {
                                    url: format!("http://127.0.0.1:{}", ready.port),
                                    token: token.clone(),
                                    port: ready.port,
                                    pid: ready.pid,
                                    version: ready.version,
                                    mode: "sidecar".into(),
                                    startup_ms_wall: Some(started.elapsed().as_millis()),
                                    startup_ms_python: ready.startup_ms,
                                };
                                *app.state::<EngineState>().info.lock().unwrap() = Some(info.clone());
                                let _ = app.emit("engine-ready", info);
                            }
                            Err(e) => push_log(&app, format!("ligne READY illisible : {e}")),
                        }
                    } else {
                        push_log(&app, line);
                    }
                }
                CommandEvent::Stderr(bytes) => push_log(&app, String::from_utf8_lossy(&bytes).trim().to_string()),
                CommandEvent::Error(err) => push_log(&app, format!("erreur : {err}")),
                CommandEvent::Terminated(payload) => {
                    let state = app.state::<EngineState>();
                    *state.info.lock().unwrap() = None;
                    *state.error.lock().unwrap() =
                        Some(format!("le moteur s'est arrêté (code {:?}, signal {:?})", payload.code, payload.signal));
                    let _ = app.emit("engine-exited", payload.code);
                    break;
                }
                _ => {}
            }
        }
    });
    Ok(())
}

fn stop_engine(app: &AppHandle) {
    if let Some(child) = app.state::<EngineState>().child.lock().unwrap().take() {
        // kill() ferme aussi l'entrée standard : le moteur lancé avec
        // --exit-on-stdin-eof s'arrête même si seul l'amorceur PyInstaller est tué.
        let _ = child.kill();
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_dialog::init())
        .manage(EngineState::default())
        .invoke_handler(tauri::generate_handler![engine_info, platform_info, autotest_config, autotest_finish])
        .setup(|app| {
            if let Err(e) = spawn_engine(app.handle()) {
                *app.state::<EngineState>().error.lock().unwrap() = Some(e);
            }
            if autotest_config().is_some() {
                // Garde-fou : un test automatique ne doit jamais bloquer l'intégration continue.
                let handle = app.handle().clone();
                std::thread::spawn(move || {
                    std::thread::sleep(std::time::Duration::from_secs(300));
                    eprintln!("OLB_AUTOTEST_ERROR délai dépassé");
                    stop_engine(&handle);
                    std::process::exit(2);
                });
            }
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("erreur au démarrage de l'application")
        .run(|app, event| {
            if let RunEvent::Exit = event {
                stop_engine(app);
            }
        });
}
