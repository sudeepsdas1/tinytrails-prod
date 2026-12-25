import type { StoryItem } from '@tinytrails/content';
import { SING_TRACKS, type SingTrack } from './singalong.generated';

export type { SingTrack };

/**
 * Rhymes are sung along, not read out: the music (the tune on a glockenspiel, made in code, no
 * voice and no AI) plays, and each word lights up on its note, for a grown-up and child to sing.
 * The music and its timings come from tools/voice/rhyme_tune.py --sing-along --app.
 */
export const singTrackFor = (id: string): SingTrack | undefined => SING_TRACKS[id];

/** A place in the rhyme (a scene and one of its lines) and when it comes in the music, in seconds. */
export interface SingStep {
  scene: number;
  line: number;
  at: number;
}

/** A line comes up this long before its first note, so the singer sees it coming. */
const LOOK_AHEAD = 0.4;

/**
 * When each scene and line comes in the music. The first is up from the start (during the bar
 * that counts in); a scene with no words comes when the line before it ends (at the end of the
 * rhyme, during the music's ending).
 */
export function singSteps(item: StoryItem, track: SingTrack): SingStep[] {
  const steps: SingStep[] = [];
  let lastEnd = 0;
  item.scenes.forEach((s, scene) => {
    if (s.lines.length === 0) {
      steps.push({ scene, line: 0, at: lastEnd });
      return;
    }
    s.lines.forEach((n, line) => {
      const t = track.lines[n - 1];
      if (!t) return;
      const before = steps[steps.length - 1]?.at ?? -1;
      steps.push({
        scene,
        line,
        at: steps.length === 0 ? 0 : Math.max(before + 0.1, t.start - LOOK_AHEAD),
      });
      lastEnd = t.end;
    });
  });
  return steps;
}

/** The step at time `t` (the last one that has come). */
export function stepAt(steps: readonly SingStep[], t: number): SingStep {
  let found = steps[0] ?? { scene: 0, line: 0, at: 0 };
  for (const s of steps) if (s.at <= t) found = s;
  return found;
}

/** How long each scene is up (for the picture's slow drift). */
export function sceneLengths(
  steps: readonly SingStep[],
  seconds: number,
  scenes: number,
): number[] {
  const starts = Array.from(
    { length: scenes },
    (_, i) => steps.find((s) => s.scene === i)?.at ?? 0,
  );
  return starts.map((a, i) =>
    Math.max(1, (i + 1 < scenes ? (starts[i + 1] ?? seconds) : seconds) - a),
  );
}

/**
 * Where the sing-along is, in seconds of music. It runs on the phone's clock, so the words keep
 * time with the sound off too; while the music is heard it follows the music (`sync`).
 */
export class SingClock {
  private base = 0;
  private since: number | null = null;
  now(): number {
    return this.since === null ? this.base : this.base + (Date.now() - this.since) / 1000;
  }
  start(): void {
    if (this.since === null) this.since = Date.now();
  }
  pause(): void {
    this.base = this.now();
    this.since = null;
  }
  reset(): void {
    this.base = 0;
    this.since = null;
  }
  sync(t: number): void {
    this.base = t;
    if (this.since !== null) this.since = Date.now();
  }
}
