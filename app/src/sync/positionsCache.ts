import type { EngineClient, Player } from "../engine/client";

/**
 * Cache des positions par numéro d'image, alimenté par blocs depuis le moteur.
 * Le calque ne doit jamais attendre le réseau pendant le rendu : on lit le
 * cache de manière synchrone et on précharge le bloc suivant à l'avance.
 */
export class PositionsCache {
  private frames = new Map<number, Player[]>();
  private loading = new Map<number, Promise<void>>();
  private loaded = new Set<number>();
  readonly fetchTimesMs: number[] = [];

  constructor(
    private engine: EngineClient,
    private fps: number,
    private chunk = 500,
    private prefetchMargin = 150,
  ) {}

  get(frame: number): Player[] | undefined {
    const c = Math.floor(frame / this.chunk);
    void this.ensure(c);
    if (frame % this.chunk > this.chunk - this.prefetchMargin) void this.ensure(c + 1);
    return this.frames.get(frame);
  }

  /** Charge le bloc contenant `frame` et attend la fin du chargement. */
  async load(frame: number): Promise<void> {
    await this.ensure(Math.floor(frame / this.chunk));
  }

  private ensure(c: number): Promise<void> {
    if (c < 0 || this.loaded.has(c)) return Promise.resolve();
    const pending = this.loading.get(c);
    if (pending) return pending;
    const t0 = performance.now();
    const p = this.engine
      .positions(c * this.chunk, this.chunk, this.fps)
      .then(({ frames }) => {
        for (const f of frames) this.frames.set(f.frame, f.players);
        this.loaded.add(c);
        this.fetchTimesMs.push(Math.round(performance.now() - t0));
      })
      .finally(() => this.loading.delete(c));
    this.loading.set(c, p);
    return p;
  }
}
