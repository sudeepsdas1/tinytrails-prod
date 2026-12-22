/**
 * A small speed meter for the 3D trail, shown in Grown-ups > Testing tools, so lag can be
 * measured on a real phone instead of guessed. It keeps the last few seconds of drawn frames:
 * frames per second, and how long each frame took in JavaScript (the trail draws on the
 * JavaScript thread, so long frames there also delay taps and the rest of the app).
 */
const WINDOW_MS = 5000;
const frames: { at: number; ms: number }[] = [];

export function recordFrame(at: number, ms: number): void {
  frames.push({ at, ms });
  while (frames.length > 0 && at - frames[0]!.at > WINDOW_MS) frames.shift();
}

export interface TrailSpeed {
  fps: number;
  averageMs: number;
  slowFrames: number;
  worstMs: number;
}

export function trailSpeed(): TrailSpeed | null {
  if (frames.length < 2) return null;
  const span = (frames[frames.length - 1]!.at - frames[0]!.at) / 1000;
  const total = frames.reduce((a, f) => a + f.ms, 0);
  return {
    fps: span > 0 ? Math.round(frames.length / span) : 0,
    averageMs: Math.round((total / frames.length) * 10) / 10,
    // Longer than a 60 Hz frame: the screen had to wait for the trail.
    slowFrames: frames.filter((f) => f.ms > 16.7).length,
    worstMs: Math.round(frames.reduce((a, f) => Math.max(a, f.ms), 0)),
  };
}

export function describeSpeed(s: TrailSpeed | null): string {
  if (!s) return 'Not measured yet. Scroll the trail for a few seconds, then come back.';
  return `${s.fps} frames a second (last 5 s of drawing), ${s.averageMs} ms of work per frame, ${s.slowFrames} slow frames, slowest ${s.worstMs} ms.`;
}

/** How long the trail took to open: until the first full picture, and the longest pause in it. */
let startup: { totalMs: number; longestMs: number; steps: string } | null = null;

/** `steps`: where the time went, e.g. "set-up 120 ms, first picture 300 ms". */
export function recordStartup(totalMs: number, longestMs: number, steps = ''): void {
  startup = { totalMs: Math.round(totalMs), longestMs: Math.round(longestMs), steps };
}

export function describeStartup(): string {
  if (!startup) return 'Not measured yet. Open the trail first.';
  return `${startup.totalMs} ms to open, longest pause ${startup.longestMs} ms${startup.steps ? ` (${startup.steps})` : ''}.`;
}

/**
 * Light mode for slower phones (fewer things drawn, fewer frames while still). Turned on when
 * frames take too long, and kept for the rest of the session so the trail opens light next time.
 */
let lite = false;

export function setTrailLite(on: boolean): void {
  lite = on;
}

export function trailLite(): boolean {
  return lite;
}
