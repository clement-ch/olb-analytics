import { useCallback, useEffect, useRef, useState } from "react";
import {
  EngineClient,
  finishAutotest,
  getAutotestConfig,
  getPlatformInfo,
  isElectron,
  isTauri,
  pickVideoFile,
  waitForEngine,
  type AutotestConfig,
  type PlatformInfo,
  type ProbeResult,
} from "./engine/client";
import { FrameSync, supportsRvfc, type ClockMode, type SyncStats } from "./sync/FrameSync";
import { PositionsCache } from "./sync/positionsCache";
import { runBattery, type BatteryResult } from "./sync/testBattery";

type SourceMode = "engine" | "asset";

interface LoadedMedia {
  path: string;
  name: string;
  src: string;
  source: SourceMode;
  probe: ProbeResult;
}

const FPS_PRESETS: Array<[string, number]> = [
  ["23,976", 24000 / 1001],
  ["24", 24],
  ["25", 25],
  ["29,97", 30000 / 1001],
  ["30", 30],
  ["50", 50],
  ["59,94", 60000 / 1001],
  ["60", 60],
];

function detectFps(p: ProbeResult): number | null {
  const v = p.video;
  if (v?.fps_num && v.fps_den) return v.fps_num / v.fps_den;
  if (v?.fps) return v.fps;
  if (p.generator) return p.generator.fps_num / p.generator.fps_den;
  return null;
}

function pct(n: number, d: number) {
  return d ? `${((100 * n) / d).toFixed(1)} %` : "–";
}

export default function App() {
  const [engine, setEngine] = useState<EngineClient | null>(null);
  const [engineError, setEngineError] = useState<string | null>(null);
  const [healthMs, setHealthMs] = useState<number | null>(null);
  const [platform, setPlatform] = useState<PlatformInfo | null>(null);
  const [media, setMedia] = useState<LoadedMedia | null>(null);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [fps, setFps] = useState<number>(25);
  const [sourceMode, setSourceMode] = useState<SourceMode>("engine");
  const [clock, setClock] = useState<ClockMode>(supportsRvfc() ? "rvfc" : "raf");
  const [overlayVisible, setOverlayVisible] = useState(true);
  const [verify, setVerify] = useState(true);
  const [labels, setLabels] = useState(true);
  const [rate, setRate] = useState(1);
  const [paused, setPaused] = useState(true);
  const [frame, setFrame] = useState<number | null>(null);
  const [stats, setStats] = useState<SyncStats | null>(null);
  const [pathInput, setPathInput] = useState("");
  const [battery, setBattery] = useState<{ label: string; pct: number } | null>(null);
  const [batteryResult, setBatteryResult] = useState<BatteryResult | null>(null);
  const [reportPath, setReportPath] = useState<string | null>(null);
  const [autotest, setAutotest] = useState<AutotestConfig | null>(null);
  const autotestStarted = useRef(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const syncRef = useRef<FrameSync | null>(null);
  const cacheRef = useRef<PositionsCache | null>(null);

  // Démarrage : moteur + informations plateforme.
  useEffect(() => {
    getPlatformInfo().then(setPlatform).catch(() => undefined);
    waitForEngine()
      .then(async (info) => {
        const client = new EngineClient(info);
        const t0 = performance.now();
        await client.health();
        setHealthMs(Math.round(performance.now() - t0));
        setEngine(client);
      })
      .catch((e) => setEngineError(String(e)));
  }, []);

  // (Re)création du synchroniseur quand la vidéo ou la cadence change.
  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!engine || !media || !video || !canvas) return;
    const cache = new PositionsCache(engine, fps);
    const sync = new FrameSync(video, canvas, cache, fps, clock, {
      visible: overlayVisible,
      verify,
      showLabels: labels,
    });
    cacheRef.current = cache;
    syncRef.current = sync;
    const off = sync.onProcessed((p) => setFrame(p.frame));
    cache.load(0).then(() => sync.redraw());
    sync.start();
    const timer = window.setInterval(() => setStats(structuredClone(sync.stats)), 250);
    return () => {
      off();
      clearInterval(timer);
      sync.dispose();
      syncRef.current = null;
    };
    // Les options d'affichage sont appliquées sans recréer le synchroniseur (voir ci-dessous).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine, media, fps]);

  useEffect(() => {
    const s = syncRef.current;
    if (!s) return;
    s.options = { visible: overlayVisible, verify, showLabels: labels };
    s.redraw();
  }, [overlayVisible, verify, labels]);

  useEffect(() => {
    syncRef.current?.setMode(clock);
  }, [clock]);

  useEffect(() => {
    if (videoRef.current) videoRef.current.playbackRate = rate;
  }, [rate]);

  const loadPath = useCallback(
    async (path: string, mode: SourceMode) => {
      if (!engine) return;
      setVideoError(null);
      setBatteryResult(null);
      setReportPath(null);
      const reg = await engine.registerMedia(path);
      const probe = await engine.probe(reg.id);
      let src = engine.streamUrl(reg.id);
      if (mode === "asset" && isTauri()) {
        const { convertFileSrc } = await import("@tauri-apps/api/core");
        src = convertFileSrc(path);
      }
      const detected = detectFps(probe);
      if (detected) setFps(detected);
      setMedia({ path, name: reg.name, src, source: mode, probe });
    },
    [engine],
  );

  // Test automatique : chargement de la vidéo indiquée par OLB_SPIKE_AUTOTEST.
  useEffect(() => {
    if (!engine) return;
    getAutotestConfig()
      .then(async (cfg) => {
        if (!cfg) return;
        setAutotest(cfg);
        if (cfg.clock === "raf" || cfg.clock === "rvfc") setClock(cfg.clock);
        await loadPath(cfg.video, "engine");
      })
      .catch((e) => finishAutotest(null, `chargement impossible : ${e}`));
  }, [engine, loadPath]);

  const openFile = async () => {
    try {
      if (isTauri() || isElectron()) {
        const picked = await pickVideoFile();
        if (picked) await loadPath(picked, isTauri() ? sourceMode : "engine");
      } else if (pathInput.trim()) {
        await loadPath(pathInput.trim(), "engine");
      }
    } catch (e) {
      setVideoError(String(e));
    }
  };

  const step = (n: number) => {
    const v = videoRef.current;
    const s = syncRef.current;
    if (!v || !s) return;
    v.pause();
    const cur = s.currentFrame() ?? Math.floor(v.currentTime * fps);
    s.seekToFrame(Math.max(0, cur + n));
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) void v.play();
    else v.pause();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
      } else if (e.code === "ArrowRight") step(e.shiftKey ? 10 : 1);
      else if (e.code === "ArrowLeft") step(e.shiftKey ? -10 : -1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const startBattery = async () => {
    const v = videoRef.current;
    const s = syncRef.current;
    const cache = cacheRef.current;
    if (!v || !s || !cache || !engine || !media) return;
    setVerify(true);
    s.options = { ...s.options, verify: true };
    setBatteryResult(null);
    setReportPath(null);
    const frameCount =
      media.probe.video?.frame_count ?? media.probe.generator?.frame_count ?? Math.floor(v.duration * fps);
    let savedPath: string | null = null;
    let failure: string | null = null;
    try {
      if (v.error) throw new Error(`vidéo illisible (code ${v.error.code})`);
      if (v.readyState < 2) {
        await new Promise<void>((resolve, reject) => {
          const t = setTimeout(() => reject(new Error("vidéo non chargée après 20 s")), 20_000);
          v.addEventListener("loadeddata", () => (clearTimeout(t), resolve()), { once: true });
          v.addEventListener("error", () => (clearTimeout(t), reject(new Error(`vidéo illisible (code ${v.error?.code})`))), { once: true });
        });
      }
      const result = await runBattery(v, s, frameCount, (label, p) => setBattery({ label, pct: p }), (f) =>
        cache.load(f),
      );
      setBatteryResult(result);
      const report = {
        schema: "olb-spike-sync-report/1",
        createdAt: new Date().toISOString(),
        platform,
        engine: { ...engine.info, token: undefined, healthMs },
        positionsFetchMs: cache.fetchTimesMs,
        media: { name: media.name, source: media.source, probe: media.probe, fps },
        clock,
        rvfcSupported: supportsRvfc(),
        battery: result,
      };
      const saved = await engine.saveReport(report);
      savedPath = saved.path;
      setReportPath(saved.path);
    } catch (e) {
      failure = String(e);
      setVideoError(`Batterie interrompue : ${e}`);
    } finally {
      setBattery(null);
    }
    if (autotest) await finishAutotest(savedPath, failure);
  };

  useEffect(() => {
    if (!autotest || !media || autotestStarted.current || !syncRef.current) return;
    autotestStarted.current = true;
    void startBattery();
  });

  const v = media?.probe.video;
  const codecWarning = v && /hev1|hvc1/.test(v.codec);

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="logo">OLB</span>
          <div>
            <h1>Analytics — spike technique</h1>
            <p>Lecteur vidéo + calque synchronisé image par image</p>
          </div>
        </div>
        <div className="chips">
          <span className={`chip ${engine ? "ok" : engineError ? "ko" : "wait"}`}>
            Moteur {engine ? `v${engine.info.version} (${engine.info.mode})` : engineError ? "en erreur" : "démarrage…"}
          </span>
          <span className="chip">{platform ? `${platform.shell} · ${platform.os} ${platform.arch}` : "…"}</span>
          <span className={`chip ${supportsRvfc() ? "ok" : "ko"}`}>
            requestVideoFrameCallback {supportsRvfc() ? "disponible" : "absent"}
          </span>
        </div>
      </header>

      <main className="layout">
        <section className="stage-col">
          <div className="stage">
            {media ? (
              <>
                <video
                  key={media.src}
                  ref={videoRef}
                  src={media.src}
                  crossOrigin={media.source === "engine" ? "anonymous" : undefined}
                  preload="auto"
                  playsInline
                  muted
                  onPlay={() => setPaused(false)}
                  onPause={() => setPaused(true)}
                  onError={() => setVideoError(`Lecture impossible (code ${videoRef.current?.error?.code ?? "?"}). Codec non pris en charge par cette vue web ?`)}
                />
                <canvas ref={canvasRef} className="overlay" />
              </>
            ) : (
              <div className="empty">
                <p>Ouvre une vidéo de test (dossier <code>samples/</code>) pour commencer.</p>
              </div>
            )}
          </div>

          <div className="transport">
            <button onClick={() => step(-10)} disabled={!media} title="Maj + ←">−10</button>
            <button onClick={() => step(-1)} disabled={!media} title="←">−1</button>
            <button className="primary" onClick={togglePlay} disabled={!media} title="Espace">
              {paused ? "Lecture" : "Pause"}
            </button>
            <button onClick={() => step(1)} disabled={!media} title="→">+1</button>
            <button onClick={() => step(10)} disabled={!media} title="Maj + →">+10</button>
            <label>
              Vitesse
              <select value={rate} onChange={(e) => setRate(Number(e.target.value))}>
                {[0.1, 0.25, 0.5, 1, 1.5, 2, 4].map((r) => (
                  <option key={r} value={r}>{r}x</option>
                ))}
              </select>
            </label>
            <span className="frame">Image {frame ?? "–"}</span>
          </div>
          {videoError && <p className="error">{videoError}</p>}
          {codecWarning && (
            <p className="warn">
              Vidéo H.265 : la prise en charge varie selon le système (WebView2 dépend des extensions HEVC de Windows).
              Une conversion en H.264 à l'import est recommandée.
            </p>
          )}
        </section>

        <aside className="panel">
          <div className="card">
            <h2>Vidéo</h2>
            {isTauri() || isElectron() ? (
              <>
                {isTauri() && (
                  <label>
                    Source
                    <select value={sourceMode} onChange={(e) => setSourceMode(e.target.value as SourceMode)}>
                      <option value="engine">Moteur (HTTP local, Range)</option>
                      <option value="asset">Protocole asset Tauri</option>
                    </select>
                  </label>
                )}
                <button className="primary wide" onClick={openFile} disabled={!engine}>
                  Ouvrir une vidéo…
                </button>
              </>
            ) : (
              <div className="row">
                <input
                  placeholder="Chemin absolu de la vidéo"
                  value={pathInput}
                  onChange={(e) => setPathInput(e.target.value)}
                />
                <button onClick={openFile} disabled={!engine}>Charger</button>
              </div>
            )}
            {media && (
              <dl>
                <dt>Fichier</dt><dd>{media.name}</dd>
                <dt>Codec</dt><dd>{v ? `${v.codec} ${v.width}×${v.height}` : media.probe.container}</dd>
                <dt>Images</dt><dd>{v?.frame_count ?? media.probe.generator?.frame_count ?? "?"}</dd>
                <dt>Cadence</dt><dd>{v ? `${v.fps.toFixed(3)} img/s${v.constant_frame_rate ? "" : " (variable)"}` : "non détectée"}</dd>
                <dt>Source</dt><dd>{media.source === "engine" ? "moteur HTTP" : "asset Tauri"}</dd>
              </dl>
            )}
            <label>
              Cadence utilisée
              <select value={fps} onChange={(e) => setFps(Number(e.target.value))}>
                {!FPS_PRESETS.some(([, f]) => Math.abs(f - fps) < 1e-6) && <option value={fps}>{fps.toFixed(3)}</option>}
                {FPS_PRESETS.map(([l, f]) => (
                  <option key={l} value={f}>{l} img/s</option>
                ))}
              </select>
            </label>
          </div>

          <div className="card">
            <h2>Calque</h2>
            <label>
              Horloge
              <select value={clock} onChange={(e) => setClock(e.target.value as ClockMode)}>
                <option value="rvfc" disabled={!supportsRvfc()}>requestVideoFrameCallback (recommandé)</option>
                <option value="raf">requestAnimationFrame + currentTime</option>
              </select>
            </label>
            <label className="check"><input type="checkbox" checked={overlayVisible} onChange={(e) => setOverlayVisible(e.target.checked)} /> Afficher le calque</label>
            <label className="check"><input type="checkbox" checked={labels} onChange={(e) => setLabels(e.target.checked)} /> Numéros des joueurs</label>
            <label className="check"><input type="checkbox" checked={verify} onChange={(e) => setVerify(e.target.checked)} /> Contrôle automatique (code-barres)</label>
          </div>

          <div className="card">
            <h2>Mesures en direct</h2>
            {stats ? (
              <dl>
                <dt>Images contrôlées</dt><dd>{stats.checked}</dd>
                <dt>Calque exact</dt><dd className={stats.checked && stats.exact === stats.checked ? "good" : ""}>{pct(stats.exact, stats.checked)}</dd>
                <dt>Écarts</dt><dd>{Object.entries(stats.deltas).filter(([k]) => k !== "0").map(([k, n]) => `${k} : ${n}`).join(" · ") || "aucun"}</dd>
                <dt>Échecs lecture</dt><dd>{Object.entries(stats.decodeFailures).map(([k, n]) => `${k} : ${n}`).join(" · ") || "0"}</dd>
                <dt>Images sautées</dt><dd>{stats.compositorDropped}</dd>
                <dt>Positions absentes</dt><dd>{stats.missingPositions}</dd>
                <dt>Coût du rappel</dt><dd>{stats.callbackMsAvg} ms (max {stats.callbackMsMax})</dd>
                <dt>Seek sans rVFC</dt><dd>{stats.seekWithoutRvfc}</dd>
              </dl>
            ) : (
              <p className="muted">En attente d'une vidéo.</p>
            )}
            <div className="row">
              <button onClick={() => syncRef.current?.resetStats()} disabled={!media}>Réinitialiser</button>
            </div>
          </div>

          <div className="card">
            <h2>Batterie de tests</h2>
            <p className="muted">≈ 45 s : 60 positionnements, pas à pas, lecture à 1x, 0,25x et 2x. Le rapport est enregistré dans <code>~/OLB-spike-rapports/</code>.</p>
            <button className="primary wide" onClick={startBattery} disabled={!media || !!battery}>
              {battery ? `${battery.label} — ${Math.round(battery.pct * 100)} %` : "Lancer la batterie"}
            </button>
            {batteryResult && (
              <dl>
                <dt>Seek exact</dt><dd>{batteryResult.seek.seekExact}/{batteryResult.seek.samples.length}</dd>
                <dt>Calque après seek</dt><dd>{batteryResult.seek.overlayExact}/{batteryResult.seek.samples.length}</dd>
                <dt>Pas à pas exact</dt><dd>{batteryResult.step.seekExact}/{batteryResult.step.samples.length} (calque {batteryResult.step.overlayExact})</dd>
                {batteryResult.playback.map((p) => (
                  <div key={p.rate} className="contents">
                    <dt>Lecture {p.rate}x</dt>
                    <dd>{pct(p.stats.exact, p.stats.checked)} exact sur {p.stats.checked}{p.quality ? ` · ${p.quality.droppedVideoFrames} perdues` : ""}</dd>
                  </div>
                ))}
              </dl>
            )}
            {reportPath && <p className="good small">Rapport : {reportPath}</p>}
          </div>

          {engine && (
            <div className="card small">
              <h2>Moteur</h2>
              <dl>
                <dt>URL</dt><dd>{engine.info.url}</dd>
                <dt>PID</dt><dd>{engine.info.pid}</dd>
                <dt>Démarrage</dt><dd>{engine.info.startupMsWall != null ? `${engine.info.startupMsWall} ms (coque)` : "–"}{engine.info.startupMsPython != null ? ` · ${engine.info.startupMsPython} ms (Python)` : ""}</dd>
                <dt>Latence /health</dt><dd>{healthMs} ms</dd>
                {platform?.webviewVersion && (<><dt>Vue web</dt><dd>{platform.webviewVersion}</dd></>)}
              </dl>
            </div>
          )}
          {engineError && <p className="error">{engineError}</p>}
        </aside>
      </main>
    </div>
  );
}
