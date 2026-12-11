/**
 * Lecture du code-barres incrusté par tools/generate_test_video.py.
 * La spécification (positions relatives, nombre de cellules) doit rester
 * identique à celle du générateur.
 *
 * Principe : on recopie uniquement la bande du code-barres de l'image vidéo
 * actuellement présentée dans un petit canvas, puis on lit la luminance au
 * centre de chaque cellule. Le résultat est le numéro d'image RÉELLEMENT
 * affiché, indépendamment de toute horloge : c'est l'arbitre de la mesure.
 */

export const BARCODE = {
  x0: 0.05,
  y0: 0.015,
  h: 0.05,
  w: 0.9,
  cells: 23, // garde blanche, garde noire, 20 bits (poids fort d'abord), parité paire
  dataBits: 20,
} as const;

const PX_PER_CELL = 8;

export type DecodeResult =
  | { ok: true; frame: number }
  | { ok: false; reason: "tainted" | "draw-error" | "guard" | "parity" | "no-frame" };

export class BarcodeReader {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  constructor() {
    this.canvas = document.createElement("canvas");
    this.canvas.width = BARCODE.cells * PX_PER_CELL;
    this.canvas.height = PX_PER_CELL;
    const ctx = this.canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new Error("Canvas 2D indisponible");
    this.ctx = ctx;
  }

  read(video: HTMLVideoElement): DecodeResult {
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    if (!vw || !vh) return { ok: false, reason: "no-frame" };
    const sx = BARCODE.x0 * vw;
    const sw = BARCODE.w * vw;
    // On ne lit que le tiers central en hauteur pour éviter les bords flous.
    const sy = (BARCODE.y0 + BARCODE.h / 3) * vh;
    const sh = (BARCODE.h / 3) * vh;
    let data: Uint8ClampedArray;
    try {
      this.ctx.drawImage(video, sx, sy, sw, sh, 0, 0, this.canvas.width, this.canvas.height);
      data = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height).data;
    } catch (e) {
      // SecurityError : vidéo d'une autre origine sans en-têtes CORS (canvas « souillé »).
      // Autre erreur : image momentanément indisponible (ex. pendant un changement de vitesse).
      return { ok: false, reason: e instanceof DOMException && e.name === "SecurityError" ? "tainted" : "draw-error" };
    }
    const bits: number[] = [];
    const y = PX_PER_CELL >> 1;
    for (let i = 0; i < BARCODE.cells; i++) {
      // Moyenne des 4 pixels centraux de la cellule.
      let lum = 0;
      for (let dx = 3; dx <= 4; dx++) {
        for (let dy = y - 1; dy <= y; dy++) {
          const o = (dy * this.canvas.width + i * PX_PER_CELL + dx) * 4;
          lum += 0.299 * data[o] + 0.587 * data[o + 1] + 0.114 * data[o + 2];
        }
      }
      bits.push(lum / 4 > 128 ? 1 : 0);
    }
    if (bits[0] !== 1 || bits[1] !== 0) return { ok: false, reason: "guard" };
    const payload = bits.slice(2, 2 + BARCODE.dataBits);
    const parity = payload.reduce((a, b) => a + b, 0) % 2;
    if (parity !== bits[2 + BARCODE.dataBits]) return { ok: false, reason: "parity" };
    return { ok: true, frame: payload.reduce((acc, b) => (acc << 1) | b, 0) };
  }
}
