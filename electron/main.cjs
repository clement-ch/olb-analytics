/**
 * Coque Electron de COMPARAISON pour le spike (non destinée à la distribution).
 * Elle charge exactement la même interface (app/dist) et lance exactement le
 * même moteur Python (sidecar PyInstaller) que la coque Tauri, afin de comparer
 * le comportement vidéo à périmètre identique : Chromium embarqué (Electron)
 * contre vue web du système (Tauri : WebKit sous macOS, WebView2 sous Windows).
 *
 * Lancement : cd electron && npm install && npm start
 * Prérequis : app/dist construit (cd app && npm run build) et sidecar construit
 * (python tools/build_sidecar.py), ou variable OLB_ENGINE_BIN.
 */
const { app, BrowserWindow, dialog, ipcMain, protocol, net } = require("electron");
const { spawn, execFileSync } = require("node:child_process");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const readline = require("node:readline");
const { pathToFileURL } = require("node:url");

const ROOT = path.resolve(__dirname, "..");
const DIST = path.join(ROOT, "app", "dist");
const READY_PREFIX = "OLB_ENGINE_READY ";

protocol.registerSchemesAsPrivileged([
  { scheme: "app", privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } },
]);

let engineChild = null;
let engineInfo = null;
let engineError = null;

function findEngineBinary() {
  if (process.env.OLB_ENGINE_BIN) return process.env.OLB_ENGINE_BIN;
  const dir = path.join(ROOT, "app", "src-tauri", "binaries");
  let triple = "";
  try {
    triple = execFileSync("rustc", ["-vV"], { encoding: "utf8" }).match(/host: (.+)/)[1].trim();
  } catch {
    /* rustc absent : on prend le premier binaire trouvé */
  }
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.startsWith("olb-engine-")) : [];
  const match = files.find((f) => triple && f.includes(triple)) ?? files[0];
  if (!match) throw new Error(`Aucun sidecar dans ${dir} : lance d'abord python tools/build_sidecar.py`);
  return path.join(dir, match);
}

function startEngine() {
  const token = crypto.randomBytes(16).toString("hex");
  const started = Date.now();
  const bin = findEngineBinary();
  engineChild = spawn(bin, ["--port", "0", "--token", token, "--exit-on-stdin-eof"], {
    stdio: ["pipe", "pipe", "pipe"],
    windowsHide: true,
  });
  readline.createInterface({ input: engineChild.stdout }).on("line", (line) => {
    if (!line.startsWith(READY_PREFIX)) return;
    const ready = JSON.parse(line.slice(READY_PREFIX.length));
    engineInfo = {
      url: `http://127.0.0.1:${ready.port}`,
      token,
      port: ready.port,
      pid: ready.pid,
      version: ready.version,
      mode: "sidecar",
      startupMsWall: Date.now() - started,
      startupMsPython: ready.startup_ms,
    };
  });
  engineChild.stderr.on("data", (d) => process.stderr.write(d));
  engineChild.on("exit", (code) => {
    engineInfo = null;
    engineError = `le moteur s'est arrêté (code ${code})`;
  });
}

function stopEngine() {
  if (engineChild && engineChild.exitCode === null) engineChild.kill();
  engineChild = null;
}

function autotest() {
  const video = process.env.OLB_SPIKE_AUTOTEST;
  return video ? { video, clock: process.env.OLB_SPIKE_AUTOTEST_CLOCK ?? null } : null;
}

app.whenReady().then(() => {
  // Sert app/dist sous app://olb/ (origine stable, compatible CORS avec le moteur).
  protocol.handle("app", (req) => {
    const { pathname } = new URL(req.url);
    const file = path.join(DIST, decodeURIComponent(pathname === "/" ? "/index.html" : pathname));
    if (!file.startsWith(DIST)) return new Response("interdit", { status: 403 });
    return net.fetch(pathToFileURL(file).toString());
  });

  ipcMain.handle("engine-info", () => {
    if (engineError) throw new Error(engineError);
    return engineInfo;
  });
  ipcMain.handle("platform-info", () => ({
    os: process.platform === "darwin" ? "macos" : process.platform,
    arch: process.arch,
    webviewVersion: `Chromium ${process.versions.chrome} (Electron ${process.versions.electron})`,
  }));
  ipcMain.handle("open-video", async () => {
    const r = await dialog.showOpenDialog({
      properties: ["openFile"],
      filters: [{ name: "Vidéo", extensions: ["mp4", "m4v", "mov", "webm", "mkv"] }],
    });
    return r.canceled ? null : r.filePaths[0];
  });
  ipcMain.handle("autotest-config", () => autotest());
  ipcMain.handle("autotest-finish", (_e, reportPath, error) => {
    if (reportPath) console.log(`OLB_AUTOTEST_REPORT ${reportPath}`);
    if (error) console.error(`OLB_AUTOTEST_ERROR ${error}`);
    stopEngine();
    app.exit(error ? 1 : 0);
  });

  try {
    startEngine();
  } catch (e) {
    engineError = String(e);
  }
  if (autotest()) {
    setTimeout(() => {
      console.error("OLB_AUTOTEST_ERROR délai dépassé");
      stopEngine();
      app.exit(2);
    }, 300_000);
  }

  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 680,
    title: "OLB Analytics — spike (Electron)",
    backgroundColor: "#0b0f17",
    webPreferences: { preload: path.join(__dirname, "preload.cjs"), contextIsolation: true, sandbox: true },
  });
  win.loadURL(process.env.OLB_DEV_URL ?? "app://olb/");
});

app.on("window-all-closed", () => app.quit());
app.on("will-quit", stopEngine);
