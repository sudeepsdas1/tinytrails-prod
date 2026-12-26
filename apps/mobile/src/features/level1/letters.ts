/**
 * Tracing tracks for the letters A to Z and a to z, drawn in a 100 x 100 box.
 *
 * Each letter is a list of strokes in handwriting order, and each stroke is a list of points
 * in the direction the pen moves. The tracing game draws them as a wide faint path with a dashed
 * centre line and a green dot where the first stroke starts. This keeps every letter the same on every
 * phone, instead of using the phone's font, whose outlines overlap inside letters like A.
 *
 * Capitals sit between y 14 and y 86. Small letters: tall parts from y 8, the body from 34
 * to 74, tails down to 96.
 */

export type Point = readonly [number, number];
export type Stroke = readonly Point[];

const rad = (deg: number) => (deg * Math.PI) / 180;

/** Points on an ellipse from one angle to another (degrees; 0 is right, 90 is down, so a falling angle turns anticlockwise on screen). */
function arc(cx: number, cy: number, rx: number, ry: number, from: number, to: number): Point[] {
  const steps = Math.max(2, Math.ceil(Math.abs(to - from) / 10));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = rad(from + ((to - from) * i) / steps);
    return [Math.round((cx + rx * Math.cos(a)) * 10) / 10, Math.round((cy + ry * Math.sin(a)) * 10) / 10] as const;
  });
}

/** Points along a cubic curve. */
function cubic(p0: Point, p1: Point, p2: Point, p3: Point, steps = 10): Point[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const u = 1 - t;
    const x = u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0];
    const y = u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1];
    return [Math.round(x * 10) / 10, Math.round(y * 10) / 10] as const;
  });
}

/** Joins pieces into one stroke, dropping a point repeated where two pieces meet. */
function join(...parts: (Point | Point[])[]): Stroke {
  const out: Point[] = [];
  for (const part of parts) {
    const pts = typeof part[0] === 'number' ? [part as Point] : (part as Point[]);
    for (const p of pts) {
      const last = out[out.length - 1];
      if (!last || last[0] !== p[0] || last[1] !== p[1]) out.push(p);
    }
  }
  return out;
}

const S_CAPITAL = join(
  cubic([70, 24], [66, 16], [58, 14], [50, 14]),
  cubic([50, 14], [38, 14], [31, 21], [31, 31]),
  cubic([31, 31], [31, 42], [41, 46], [50, 50]),
  cubic([50, 50], [60, 54], [69, 58], [69, 69]),
  cubic([69, 69], [69, 80], [60, 86], [50, 86]),
  cubic([50, 86], [40, 86], [33, 82], [29, 75]),
);
const S_SMALL = join(
  cubic([64, 40], [60, 35], [55, 34], [50, 34]),
  cubic([50, 34], [42, 34], [37, 38], [37, 44]),
  cubic([37, 44], [37, 50], [44, 52], [50, 54]),
  cubic([50, 54], [57, 56], [64, 58], [64, 64]),
  cubic([64, 64], [64, 70], [58, 74], [50, 74]),
  cubic([50, 74], [43, 74], [38, 72], [35, 68]),
);
/** The round body of a, d, g and q: from its top right, anticlockwise. */
const BOWL_LEFT = join(arc(50, 54, 18, 20, -30, -390));
/** The round body of b and p: from the stem, clockwise over the top. */
const BOWL_RIGHT = join(arc(50, 54, 18, 20, 180, 540));
const CAPITAL_O = join(arc(50, 50, 26, 36, -90, -450));

export const LETTERS: Readonly<Record<string, readonly Stroke[]>> = {
  A: [join([50, 14], [24, 86]), join([50, 14], [76, 86]), join([34, 62], [66, 62])],
  B: [
    join([30, 14], [30, 86]),
    join([30, 14], arc(54, 32, 18, 18, -90, 90), [30, 50]),
    join([30, 50], arc(58, 68, 18, 18, -90, 90), [30, 86]),
  ],
  C: [join(arc(52, 50, 28, 36, -45, -315))],
  D: [join([30, 14], [30, 86]), join([30, 14], arc(44, 50, 30, 36, -90, 90), [30, 86])],
  E: [join([30, 14], [30, 86]), join([30, 14], [70, 14]), join([30, 50], [64, 50]), join([30, 86], [70, 86])],
  F: [join([30, 14], [30, 86]), join([30, 14], [70, 14]), join([30, 50], [64, 50])],
  G: [join(arc(50, 50, 28, 36, -50, -350)), join([58, 56], [78, 56])],
  H: [join([28, 14], [28, 86]), join([72, 14], [72, 86]), join([28, 50], [72, 50])],
  I: [join([50, 14], [50, 86]), join([34, 14], [66, 14]), join([34, 86], [66, 86])],
  J: [join([62, 14], [62, 66], arc(46, 66, 16, 16, 0, 180)), join([44, 14], [76, 14])],
  K: [join([30, 14], [30, 86]), join([70, 14], [30, 56]), join([44, 41], [72, 86])],
  L: [join([32, 14], [32, 86], [70, 86])],
  M: [join([24, 14], [24, 86]), join([24, 14], [50, 60], [76, 14], [76, 86])],
  N: [join([28, 14], [28, 86]), join([28, 14], [72, 86], [72, 14])],
  O: [CAPITAL_O],
  P: [join([30, 14], [30, 86]), join([30, 14], arc(54, 32, 18, 18, -90, 90), [30, 50])],
  Q: [CAPITAL_O, join([56, 66], [78, 90])],
  R: [join([30, 14], [30, 86]), join([30, 14], arc(54, 32, 18, 18, -90, 90), [30, 50]), join([48, 50], [72, 86])],
  S: [S_CAPITAL],
  T: [join([24, 14], [76, 14]), join([50, 14], [50, 86])],
  U: [join([28, 14], [28, 62], arc(50, 62, 22, 24, 180, 0), [72, 14])],
  V: [join([24, 14], [50, 86], [76, 14])],
  W: [join([18, 14], [34, 86], [50, 36], [66, 86], [82, 14])],
  X: [join([26, 14], [74, 86]), join([74, 14], [26, 86])],
  Y: [join([26, 14], [50, 50]), join([74, 14], [50, 50], [50, 86])],
  Z: [join([26, 14], [74, 14], [26, 86], [74, 86])],

  a: [BOWL_LEFT, join([68, 34], [68, 74])],
  b: [join([32, 8], [32, 74]), BOWL_RIGHT],
  c: [join(arc(50, 54, 18, 20, -40, -320))],
  d: [BOWL_LEFT, join([68, 8], [68, 74])],
  e: [join([32, 54], [68, 54], arc(50, 54, 18, 20, 0, -320))],
  f: [join(cubic([66, 14], [60, 6], [44, 6], [44, 22]), [44, 74]), join([32, 36], [60, 36])],
  g: [BOWL_LEFT, join([68, 34], [68, 84], cubic([68, 84], [68, 98], [40, 98], [34, 88]))],
  h: [join([32, 8], [32, 74]), join([32, 52], cubic([32, 52], [34, 34], [68, 32], [68, 52]), [68, 74])],
  i: [join([50, 34], [50, 74]), join([50, 19], [50, 20])],
  j: [join([54, 34], [54, 84], cubic([54, 84], [54, 98], [34, 98], [30, 88])), join([54, 19], [54, 20])],
  k: [join([34, 8], [34, 74]), join([64, 34], [34, 58]), join([45, 50], [66, 74])],
  l: [join([50, 8], [50, 74])],
  m: [
    join([22, 34], [22, 74]),
    join([22, 48], cubic([22, 48], [24, 32], [50, 32], [50, 48]), [50, 74]),
    join([50, 48], cubic([50, 48], [52, 32], [78, 32], [78, 48]), [78, 74]),
  ],
  n: [join([32, 34], [32, 74]), join([32, 52], cubic([32, 52], [34, 34], [68, 32], [68, 52]), [68, 74])],
  o: [join(arc(50, 54, 18, 20, -90, -450))],
  p: [join([32, 34], [32, 96]), BOWL_RIGHT],
  q: [BOWL_LEFT, join([68, 34], [68, 96])],
  r: [join([36, 34], [36, 74]), join([36, 54], cubic([36, 54], [40, 38], [54, 32], [66, 38]))],
  s: [S_SMALL],
  t: [join([48, 14], [48, 64], cubic([48, 64], [48, 74], [56, 76], [64, 72])), join([34, 36], [62, 36])],
  u: [join([32, 34], [32, 56], arc(50, 56, 18, 18, 180, 0)), join([68, 34], [68, 74])],
  v: [join([30, 34], [50, 74], [70, 34])],
  w: [join([20, 34], [34, 74], [50, 46], [66, 74], [80, 34])],
  x: [join([32, 34], [68, 74]), join([68, 34], [32, 74])],
  y: [join([30, 34], [50, 70]), join([70, 34], [42, 96])],
  z: [join([32, 34], [68, 34], [32, 74], [68, 74])],
};

/** The strokes for a letter, or undefined for anything else (the game then shows the plain letter). */
export const strokesFor = (glyph: string | undefined): readonly Stroke[] | undefined =>
  glyph && glyph.length === 1 ? LETTERS[glyph] : undefined;

/** An SVG path for one stroke. */
export const strokePath = (s: Stroke): string =>
  s.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join(' ');

const segment = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** How long a stroke is, in box units. */
export function strokeLength(s: Stroke): number {
  let total = 0;
  for (let i = 1; i < s.length; i++) total += segment(s[i - 1]!, s[i]!);
  return total;
}

/** How long all of a letter's strokes are together, in box units. */
export const letterLength = (strokes: readonly Stroke[]): number => strokes.reduce((t, s) => t + strokeLength(s), 0);

/**
 * Where the pointing hand starts and how far it slides to show the first stroke: to the end of its
 * first straight line, or about a third of the way round a curve.
 */
export function firstMove(strokes: readonly Stroke[]): { start: Point; move: Point } {
  const s = strokes[0]!;
  const start = s[0]!;
  // A straight first line (long first segment): slide to its end. Curves are many short pieces.
  if (segment(start, s[1]!) >= 15) return { start, move: [s[1]![0] - start[0], s[1]![1] - start[1]] };
  const goal = strokeLength(s) * 0.35;
  let run = 0;
  for (let i = 1; i < s.length; i++) {
    run += segment(s[i - 1]!, s[i]!);
    if (run >= goal) return { start, move: [s[i]![0] - start[0], s[i]![1] - start[1]] };
  }
  const end = s[s.length - 1]!;
  return { start, move: [end[0] - start[0], end[1] - start[1]] };
}
