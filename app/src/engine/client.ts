/**
 * Accès au moteur Python local.
 *
 * - Dans Tauri : la coque Rust lance le sidecar, lit la ligne OLB_ENGINE_READY
 *   et expose l'URL et le jeton via la commande `engine_info`.
 * - Dans un navigateur (développement de l'interface seule) : moteur lancé à la
 *   main (`python -m olb_engine --port 8765 --token dev`), paramètres lus dans
 *   l'URL (?engine=http://127.0.0.1:8765&token=dev) ou valeurs par défaut.
 */

export interface EngineInfo {
  url: string;
  token: string;
  port: number;
  pid: number;
  version: string;
  mode: "sidecar" | "external" | "browser";
  /** Délai mesuré par la coque entre le lancement et la ligne READY (ms). */
  startupMsWall?: number;
  /** Délai interne mesuré par Python (hors décompression PyInstaller). */
  startupMsPython?: number;
}

export interface Player {
  id: number;
  team: "home" | "away";
  number: number;
  x: number;
  y: number;
}

export interface FramePositions {
  frame: number;
  players: Player[];
}

export interface ProbeResult {
  name: string;
  container: string;
  source?: "mp4" | "generator-json";
  error?: string;
  video: null | {
    codec: string;
    width: number;
    height: number;
    fps: number;
    fps_num: number | null;
    fps_den: number | null;
    frame_count: number;
    duration_s: number;
    constant_frame_rate: boolean;
    edit_list: { segment_duration: number; media_time: number }[];
  };
  generator?: { fps: number; fps_num: number; fps_den: number; frame_count: number; codec: string };
}

export interface PlatformInfo {
  shell: "tauri" | "electron" | "browser";
  os: string;
  arch: string;
  tauriVersion?: string;
  webviewVersion?: string | null;
  userAgent: string;
}

export const isTauri = (): boolean => typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;

/** Pont exposé par la coque Electron de comparaison (electron/preload.cjs). */
interface OlbShellBridge {
  kind: "electron";
  engineInfo(): Promise<EngineInfo | null>;
  platformInfo(): Promise<{ os: string; arch: string; webviewVersion: string }>;
  openVideo(): Promise<string | null>;
  autotestConfig(): Promise<AutotestConfig | null>;
  autotestFinish(reportPath: string | null, error: string | null): Promise<void>;
}

declare global {
  interface Window {
    olbShell?: OlbShellBridge;
  }
}

export const isElectron = (): boolean => typeof window !== "undefined" && !!window.olbShell;

/** Ouvre le sélecteur de fichier natif de la coque (Tauri ou Electron). */
export async function pickVideoFile(): Promise<string | null> {
  if (window.olbShell) return window.olbShell.openVideo();
  const { open } = await import("@tauri-apps/plugin-dialog");
  const picked = await open({
    multiple: false,
    directory: false,
    filters: [{ name: "Vidéo", extensions: ["mp4", "m4v", "mov", "webm", "mkv"] }],
  });
  return typeof picked === "string" ? picked : null;
}

async function tauriInvoke<T>(cmd: string): Promise<T> {
  const { invoke } = await import("@tauri-apps/api/core");
  return invoke<T>(cmd);
}

/** Attend que le moteur soit prêt (jusqu'à `timeoutMs`). */
export async function waitForEngine(timeoutMs = 30_000): Promise<EngineInfo> {
  const deadline = performance.now() + timeoutMs;
  if (isTauri() || isElectron()) {
    while (performance.now() < deadline) {
      // lève une erreur si le moteur a planté
      const info = window.olbShell ? await window.olbShell.engineInfo() : await tauriInvoke<EngineInfo | null>("engine_info");
      if (info) return info;
      await new Promise((r) => setTimeout(r, 100));
    }
    throw new Error("Le moteur n'a pas démarré dans le délai imparti");
  }
  const params = new URLSearchParams(window.location.search);
  const url = params.get("engine") ?? "http://127.0.0.1:8765";
  const token = params.get("token") ?? "dev";
  while (performance.now() < deadline) {
    try {
      const h = await fetch(`${url}/health`).then((r) => r.json());
      return { url, token, port: Number(new URL(url).port), pid: h.pid, version: h.version, mode: "browser" };
    } catch {
      await new Promise((r) => setTimeout(r, 500));
    }
  }
  throw new Error(`Moteur injoignable sur ${url}`);
}

export async function getPlatformInfo(): Promise<PlatformInfo> {
  if (window.olbShell) {
    const p = await window.olbShell.platformInfo();
    return { ...p, shell: "electron", userAgent: navigator.userAgent };
  }
  if (isTauri()) {
    const p = await tauriInvoke<Omit<PlatformInfo, "shell" | "userAgent">>("platform_info");
    return { ...p, shell: "tauri", userAgent: navigator.userAgent };
  }
  return { shell: "browser", os: navigator.platform, arch: "", userAgent: navigator.userAgent };
}

export class EngineClient {
  constructor(readonly info: EngineInfo) {}

  private async req<T>(path: string, init?: RequestInit): Promise<T> {
    const r = await fetch(`${this.info.url}${path}`, {
      ...init,
      headers: { "X-OLB-Token": this.info.token, "Content-Type": "application/json", ...(init?.headers ?? {}) },
    });
    if (!r.ok) throw new Error(`${path} : HTTP ${r.status} ${await r.text()}`);
    return r.json() as Promise<T>;
  }

  health() {
    return this.req<{ status: string; version: string; pid: number }>("/health");
  }

  positions(start: number, count: number, fps: number) {
    return this.req<{ frames: FramePositions[] }>(`/positions?start=${start}&count=${count}&fps=${fps}`);
  }

  registerMedia(path: string) {
    return this.req<{ id: string; name: string; size: number }>("/media/register", {
      method: "POST",
      body: JSON.stringify({ path }),
    });
  }

  probe(id: string) {
    return this.req<ProbeResult>(`/media/${id}/probe`);
  }

  streamUrl(id: string): string {
    return `${this.info.url}/media/${id}/stream?token=${encodeURIComponent(this.info.token)}`;
  }

  saveReport(report: unknown) {
    return this.req<{ path: string }>("/reports", { method: "POST", body: JSON.stringify(report) });
  }
}

export interface AutotestConfig {
  video: string;
  clock?: "rvfc" | "raf" | null;
}

/** Configuration du test automatique (variable OLB_SPIKE_AUTOTEST), Tauri uniquement. */
export async function getAutotestConfig(): Promise<AutotestConfig | null> {
  if (window.olbShell) return window.olbShell.autotestConfig();
  if (!isTauri()) {
    const v = new URLSearchParams(window.location.search).get("autotest");
    return v ? { video: v } : null;
  }
  return tauriInvoke<AutotestConfig | null>("autotest_config");
}

export async function finishAutotest(reportPath: string | null, error: string | null): Promise<void> {
  if (window.olbShell) return window.olbShell.autotestFinish(reportPath, error);
  if (!isTauri()) return;
  const { invoke } = await import("@tauri-apps/api/core");
  await invoke("autotest_finish", { reportPath, error });
}
