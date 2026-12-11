import type { Player } from "../engine/client";
import { BarcodeReader, type DecodeResult } from "./barcode";
import type { PositionsCache } from "./positionsCache";

/**
 * Cœur du spike : synchronisation image par image du calque Canvas sur la vidéo.
 *
 * Deux horloges sont comparables :
 *  - "rvfc" : HTMLVideoElement.requestVideoFrameCallback. Le navigateur appelle
 *    le rappel à chaque image vidéo réellement présentée, avec son horodatage
 *    exact (mediaTime). C'est la méthode recommandée (Chromium/WebView2,
 *    WebKit/Safari 15.4+).
 *  - "raf" : requestAnimationFrame + video.currentTime. Méthode historique,
 *    connue pour être approximative (currentTime n'est pas l'image affichée).
 *
 * Contrôle automatique : à chaque image, le code-barres incrusté dans la vidéo
 * de test est lu pour connaître l'image réellement affichée, et comparé à
 * l'image utilisée pour dessiner le calque. Écart = calque - vidéo.
 */

export type ClockMode = "rvfc" | "raf";
export type TickSource = "rvfc" | "raf" | "seeked";

export interface ProcessedFrame {
  frame: number; // image utilisée pour le calque
  mediaTime: number;
  source: TickSource;
  decoded: DecodeResult | null; // image lue dans la vidéo (si contrôle actif)
  delta: number | null; // frame - décodée
  paused: boolean;
  rate: number;
}

export interface SyncStats {
  ticks: number;
  checked: number;
  exact: number;
  deltas: Record<string, number>;
  decodeFailures: Record<string, number>;
  missingPositions: number;
  compositorDropped: number;
  seekWithoutRvfc: number;
  callbackMsAvg: number;
  callbackMsMax: number;
  mismatches: Array<{ frame: number; decoded: number; mediaTime: number; source: TickSource; rate: number; paused: boolean }>;
}

/** Tolérance (en fraction d'image) contre les erreurs d'arrondi flottant. */
const FRAME_EPSILON = 0.01;

const emptyStats = (): SyncStats => ({
  ticks: 0,
  checked: 0,
  exact: 0,
  deltas: {},
  decodeFailures: {},
  missingPositions: 0,
  compositorDropped: 0,
  seekWithoutRvfc: 0,
  callbackMsAvg: 0,
  callbackMsMax: 0,
  mismatches: [],
});

export const supportsRvfc = (): boolean =>
  typeof HTMLVideoElement !== "undefined" && "requestVideoFrameCallback" in HTMLVideoElement.prototype;

export interface OverlayOptions {
  visible: boolean;
  verify: boolean;
  showLabels: boolean;
}

export class FrameSync {
  private running = false;
  private rvfcHandle: number | null = null;
  private rafHandle: number | null = null;
  private lastPresented: number | null = null;
  private lastRvfcAt = 0;
  private seekTimer: number | null = null;
  private reader = new BarcodeReader();
  private ctx: CanvasRenderingContext2D;
  private listeners = new Set<(p: ProcessedFrame) => void>();
  private lastFrame: { frame: number; players?: Player[]; decoded: DecodeResult | null } | null = null;
  private resizeObs: ResizeObserver;
  private cbTotalMs = 0;
  stats: SyncStats = emptyStats();

  constructor(
    private video: HTMLVideoElement,
    private canvas: HTMLCanvasElement,
    private cache: PositionsCache,
    private fps: number,
    public mode: ClockMode,
    public options: OverlayOptions,
  ) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D indisponible");
    this.ctx = ctx;
    this.resizeObs = new ResizeObserver(() => this.redraw());
    this.resizeObs.observe(video);
    video.addEventListener("seeked", this.onSeeked);
  }

  onProcessed(cb: (p: ProcessedFrame) => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.schedule();
  }

  stop(): void {
    this.running = false;
    if (this.rvfcHandle !== null && "cancelVideoFrameCallback" in this.video) {
      this.video.cancelVideoFrameCallback(this.rvfcHandle);
    }
    if (this.rafHandle !== null) cancelAnimationFrame(this.rafHandle);
    this.rvfcHandle = this.rafHandle = null;
  }

  dispose(): void {
    this.stop();
    this.resizeObs.disconnect();
    this.video.removeEventListener("seeked", this.onSeeked);
    if (this.seekTimer !== null) clearTimeout(this.seekTimer);
  }

  setMode(mode: ClockMode): void {
    this.stop();
    this.mode = mode;
    this.lastPresented = null;
    this.start();
  }

  resetStats(): void {
    this.stats = emptyStats();
    this.cbTotalMs = 0;
    this.lastPresented = null;
  }

  /** Positionne la vidéo au centre de l'image n (évite l'ambiguïté aux frontières). */
  seekToFrame(n: number): void {
    this.video.currentTime = (n + 0.5) / this.fps;
  }

  currentFrame(): number | null {
    return this.lastFrame?.frame ?? null;
  }

  redraw(): void {
    if (this.lastFrame) this.draw(this.lastFrame.frame, this.lastFrame.players, this.lastFrame.decoded);
  }

  private schedule(): void {
    if (!this.running) return;
    if (this.mode === "rvfc" && supportsRvfc()) {
      this.rvfcHandle = this.video.requestVideoFrameCallback(this.onVideoFrame);
    } else {
      this.rafHandle = requestAnimationFrame(this.onAnimationFrame);
    }
  }

  private onVideoFrame = (_now: number, md: VideoFrameCallbackMetadata): void => {
    this.lastRvfcAt = performance.now();
    if (!this.video.paused && this.lastPresented !== null && md.presentedFrames - this.lastPresented > 1) {
      this.stats.compositorDropped += md.presentedFrames - this.lastPresented - 1;
    }
    this.lastPresented = md.presentedFrames;
    this.process(md.mediaTime, "rvfc");
    this.schedule();
  };

  private onAnimationFrame = (): void => {
    if (!this.video.paused) this.process(this.video.currentTime, "raf");
    this.schedule();
  };

  private onSeeked = (): void => {
    if (this.mode === "raf" || !supportsRvfc()) {
      this.process(this.video.currentTime, "seeked");
      return;
    }
    // En mode rVFC, on attend le rappel de la nouvelle image. S'il ne vient pas
    // (comportement observé sur certaines versions de WebKit), on se rabat sur
    // currentTime et on le comptabilise : c'est une information du spike.
    const seekAt = performance.now();
    if (this.seekTimer !== null) clearTimeout(this.seekTimer);
    this.seekTimer = window.setTimeout(() => {
      if (this.lastRvfcAt < seekAt) {
        this.stats.seekWithoutRvfc++;
        this.process(this.video.currentTime, "seeked");
      }
    }, 250);
  };

  private process(mediaTime: number, source: TickSource): void {
    const t0 = performance.now();
    // Partie entière + petite tolérance, pour les deux horloges.
    // Constat du spike : Chromium renvoie dans mediaTime l'horodatage exact de
    // l'image (n / fps), mais WebKit renvoie, après un déplacement, la position
    // demandée ((n + 0,5) / fps). Un arrondi au plus proche donnait alors n + 1
    // sous WebKit ; la partie entière est juste dans les deux cas.
    const frame = Math.max(0, Math.floor(mediaTime * this.fps + FRAME_EPSILON));
    const players = this.cache.get(frame);
    if (!players) this.stats.missingPositions++;

    let decoded: DecodeResult | null = null;
    let delta: number | null = null;
    if (this.options.verify) {
      decoded = this.reader.read(this.video);
      if (decoded.ok) {
        delta = frame - decoded.frame;
        this.stats.checked++;
        if (delta === 0) this.stats.exact++;
        else if (this.stats.mismatches.length < 200) {
          this.stats.mismatches.push({
            frame,
            decoded: decoded.frame,
            mediaTime,
            source,
            rate: this.video.playbackRate,
            paused: this.video.paused,
          });
        }
        const key = delta > 3 ? ">+3" : delta < -3 ? "<-3" : String(delta);
        this.stats.deltas[key] = (this.stats.deltas[key] ?? 0) + 1;
      } else {
        this.stats.decodeFailures[decoded.reason] = (this.stats.decodeFailures[decoded.reason] ?? 0) + 1;
      }
    }

    this.lastFrame = { frame, players, decoded };
    this.draw(frame, players, decoded);

    const dt = performance.now() - t0;
    this.stats.ticks++;
    this.cbTotalMs += dt;
    this.stats.callbackMsAvg = +(this.cbTotalMs / this.stats.ticks).toFixed(3);
    this.stats.callbackMsMax = Math.max(this.stats.callbackMsMax, +dt.toFixed(3));

    const evt: ProcessedFrame = {
      frame,
      mediaTime,
      source,
      decoded,
      delta,
      paused: this.video.paused,
      rate: this.video.playbackRate,
    };
    this.listeners.forEach((l) => l(evt));
  }

  /** Rectangle réellement occupé par l'image dans l'élément <video> (object-fit: contain). */
  private contentRect() {
    const cw = this.video.clientWidth;
    const ch = this.video.clientHeight;
    const vw = this.video.videoWidth || cw;
    const vh = this.video.videoHeight || ch;
    const scale = Math.min(cw / vw, ch / vh);
    const w = vw * scale;
    const h = vh * scale;
    return { cw, ch, x: (cw - w) / 2, y: (ch - h) / 2, w, h };
  }

  private draw(frame: number, players: Player[] | undefined, decoded: DecodeResult | null): void {
    const dpr = window.devicePixelRatio || 1;
    const r = this.contentRect();
    const W = Math.round(r.cw * dpr);
    const H = Math.round(r.ch * dpr);
    if (this.canvas.width !== W || this.canvas.height !== H) {
      this.canvas.width = W;
      this.canvas.height = H;
    }
    const ctx = this.ctx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, r.cw, r.ch);
    if (!this.options.visible) return;

    if (players) {
      const radius = 0.026 * r.h;
      for (const p of players) {
        const cx = r.x + p.x * r.w;
        const cy = r.y + p.y * r.h;
        ctx.lineWidth = 4;
        ctx.strokeStyle = "rgba(0,0,0,0.85)";
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 2;
        ctx.strokeStyle = p.team === "home" ? "#7dd3fc" : "#fde047";
        ctx.stroke();
        // Réticule central : permet de juger un décalage au pixel près.
        ctx.beginPath();
        ctx.moveTo(cx - 4, cy);
        ctx.lineTo(cx + 4, cy);
        ctx.moveTo(cx, cy - 4);
        ctx.lineTo(cx, cy + 4);
        ctx.stroke();
        if (this.options.showLabels) {
          ctx.font = `600 ${Math.max(10, r.h * 0.022)}px system-ui, sans-serif`;
          ctx.fillStyle = ctx.strokeStyle;
          ctx.fillText(`#${p.number}`, cx + radius + 3, cy - radius * 0.6);
        }
      }
    }

    // Étiquette de contrôle en bas à droite de l'image.
    const lines = [`Calque : image ${frame}`];
    let color = "#e5e7eb";
    if (decoded) {
      if (decoded.ok) {
        const d = frame - decoded.frame;
        lines.push(`Vidéo : image ${decoded.frame}`);
        lines.push(d === 0 ? "Écart : 0" : `Écart : ${d > 0 ? "+" : ""}${d}`);
        color = d === 0 ? "#4ade80" : "#f87171";
      } else {
        lines.push(`Contrôle : ${decoded.reason}`);
        color = "#fbbf24";
      }
    }
    const fs = Math.max(12, r.h * 0.03);
    ctx.font = `700 ${fs}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
    const bw = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 16;
    const bh = lines.length * fs * 1.25 + 10;
    const bx = r.x + r.w - bw - 8;
    const by = r.y + r.h - bh - 8;
    ctx.fillStyle = "rgba(0,0,0,0.7)";
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = color;
    lines.forEach((l, i) => ctx.fillText(l, bx + 8, by + 5 + fs * (i + 1) * 1.1));
  }
}
