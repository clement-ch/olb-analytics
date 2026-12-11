import type { FrameSync, ProcessedFrame, SyncStats } from "./FrameSync";

/**
 * Batterie de tests automatique (≈ 45 s), identique sur macOS et Windows :
 *  1. Positionnement : 60 déplacements vers des images précises (seek) ;
 *  2. Pas à pas : 30 images en avant, 10 en arrière ;
 *  3. Lecture continue à 1x, 0,25x et 2x.
 * Le résultat est un objet JSON enregistré par le moteur dans
 * ~/OLB-spike-rapports/ pour comparaison entre systèmes.
 */

export interface SeekSample {
  target: number;
  overlay: number | null; // image utilisée par le calque
  video: number | null; // image lue dans la vidéo
  waitedMs: number;
  source: string | null;
}

export interface PlaybackPhase {
  rate: number;
  seconds: number;
  stats: SyncStats;
  quality: { totalVideoFrames: number; droppedVideoFrames: number } | null;
}

export interface BatteryResult {
  seek: { samples: SeekSample[]; seekExact: number; overlayExact: number; timeouts: number };
  step: { samples: SeekSample[]; seekExact: number; overlayExact: number; timeouts: number };
  playback: PlaybackPhase[];
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function nextProcessed(sync: FrameSync, timeoutMs: number): Promise<ProcessedFrame | null> {
  return new Promise((resolve) => {
    const t = setTimeout(() => {
      off();
      resolve(null);
    }, timeoutMs);
    const off = sync.onProcessed((p) => {
      clearTimeout(t);
      off();
      resolve(p);
    });
  });
}

async function seekAndMeasure(sync: FrameSync, target: number): Promise<SeekSample> {
  const t0 = performance.now();
  const wait = nextProcessed(sync, 1500);
  sync.seekToFrame(target);
  const p = await wait;
  return {
    target,
    overlay: p?.frame ?? null,
    video: p?.decoded && p.decoded.ok ? p.decoded.frame : null,
    waitedMs: Math.round(performance.now() - t0),
    source: p?.source ?? null,
  };
}

function summarize(samples: SeekSample[]) {
  return {
    samples,
    seekExact: samples.filter((s) => s.video === s.target).length,
    overlayExact: samples.filter((s) => s.video !== null && s.overlay === s.video).length,
    timeouts: samples.filter((s) => s.overlay === null).length,
  };
}

function quality(video: HTMLVideoElement) {
  if (!("getVideoPlaybackQuality" in video)) return null;
  const q = video.getVideoPlaybackQuality();
  return { totalVideoFrames: q.totalVideoFrames, droppedVideoFrames: q.droppedVideoFrames };
}

export async function runBattery(
  video: HTMLVideoElement,
  sync: FrameSync,
  frameCount: number,
  onProgress: (label: string, pct: number) => void,
  ensurePositions: (frame: number) => Promise<void>,
): Promise<BatteryResult> {
  const last = Math.max(1, frameCount - 2);
  video.pause();
  video.playbackRate = 1;

  // 1. Positionnement aléatoire mais reproductible.
  let seed = 42;
  const rand = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const targets = [0, 1, 2, last, Math.floor(last / 2)];
  while (targets.length < 60) targets.push(Math.floor(rand() * last));
  const seekSamples: SeekSample[] = [];
  for (const [i, t] of targets.entries()) {
    await ensurePositions(t);
    seekSamples.push(await seekAndMeasure(sync, t));
    onProgress("Positionnement image par image", (i / targets.length) * 0.3);
  }

  // 2. Pas à pas.
  const stepSamples: SeekSample[] = [];
  const start = Math.min(500, Math.floor(last / 3));
  await ensurePositions(start);
  for (let i = 0; i <= 30; i++) stepSamples.push(await seekAndMeasure(sync, start + i));
  for (let i = 1; i <= 10; i++) stepSamples.push(await seekAndMeasure(sync, start + 30 - i));
  onProgress("Pas à pas", 0.4);

  // 3. Lecture continue.
  const phases: Array<[number, number]> = [
    [1, 15],
    [0.25, 6],
    [2, 10],
  ];
  const playback: PlaybackPhase[] = [];
  let done = 0;
  const total = phases.reduce((a, [, s]) => a + s, 0);
  sync.seekToFrame(0);
  await nextProcessed(sync, 1500);
  for (const [rate, seconds] of phases) {
    sync.resetStats();
    const q0 = quality(video);
    video.playbackRate = rate;
    await video.play();
    for (let s = 0; s < seconds; s++) {
      await sleep(1000);
      done++;
      onProgress(`Lecture à ${rate}x`, 0.4 + 0.6 * (done / total));
    }
    video.pause();
    const q1 = quality(video);
    playback.push({
      rate,
      seconds,
      stats: structuredClone(sync.stats),
      quality:
        q0 && q1
          ? {
              totalVideoFrames: q1.totalVideoFrames - q0.totalVideoFrames,
              droppedVideoFrames: q1.droppedVideoFrames - q0.droppedVideoFrames,
            }
          : null,
    });
  }
  video.playbackRate = 1;
  sync.resetStats();
  onProgress("Terminé", 1);
  return { seek: summarize(seekSamples), step: summarize(stepSamples), playback };
}
