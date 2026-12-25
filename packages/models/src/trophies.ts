// Trophies for the Memories room: nine different shapes, one for each thing a child can achieve.
// Letters and numbers are built from chunky rounded bars, like toy blocks (no text in the art).
import type * as THREE_NS from 'three';
import type { Kit } from './kit';

export type TrophyEmblem =
  | 'cup' // first day finished
  | 'starMedal' // 7 days in a row
  | 'letters' // every letter met
  | 'numbers' // counted to 20
  | 'rainbow' // all 11 colours
  | 'crown' // all 8 shapes
  | 'storyStar' // 10 stories heard
  | 'rhymeStar' // 10 rhymes heard
  | 'forestMedal'; // a month finished

export const TROPHY_EMBLEMS: readonly TrophyEmblem[] = ['cup', 'starMedal', 'letters', 'numbers', 'rainbow', 'crown', 'storyStar', 'rhymeStar', 'forestMedal'];

type G = THREE_NS.Group;
type V3 = [number, number, number];
const GOLD = '#FFD23F';
const gold = { gloss: 1, metal: 0.7 };

/** A rounded bar from a to b (in the x-y plane), for letters and numbers. */
function bar(k: Kit, parent: G, a: [number, number], b: [number, number], r: number, colour: string, z = 0) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  k.put(parent, k.capsule(r, Math.max(0.001, len), colour, { gloss: 0.6 }), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z], [0, 0, Math.atan2(dy, dx) - Math.PI / 2]);
}

/** A friendly toy "2" (a curved top, a slanting stroke, a flat base) or "0" (an oval ring), about 0.5 x 0.8. */
function digit(k: Kit, parent: G, d: 0 | 2, colour: string, at: V3, r = 0.075) {
  const g = k.put(parent, k.group(), at);
  const o = { gloss: 0.6 };
  if (d === 0) {
    k.put(g, k.torus(0.22, r, colour, Math.PI * 2, o), [0, 0, 0], [0, 0, 0], [1, 1.55, 1]);
    return;
  }
  // the top: a little more than half a ring, opening downwards to the left
  k.put(g, k.torus(0.19, r, colour, Math.PI * 1.25, o), [0, 0.17, 0], [0, 0, -Math.PI * 0.25]);
  bar(k, g, [0.16, 0.06], [-0.2, -0.33], r, colour);
  bar(k, g, [-0.21, -0.34], [0.23, -0.34], r, colour);
}

/** A wooden base with a gold column: what a trophy figure stands on. */
function pedestal(k: Kit, g: G) {
  k.put(g, k.box(1.3, 0.3, 0.9, 0.08, '#B07A47', { gloss: 0.4 }), [0, -0.95, 0]);
  k.put(g, k.box(0.9, 0.25, 0.65, 0.06, '#8F5E36', { gloss: 0.4 }), [0, -0.68, 0]);
}

/** A ribbon with two tails in a V, hanging a medal at (0, 0). */
function ribbon(k: Kit, g: G, a: string, b: string) {
  for (const s of [-1, 1]) {
    k.put(g, k.box(0.32, 1.0, 0.05, 0.03, s < 0 ? a : b, { gloss: 0.3 }), [s * 0.2, 0.62, -0.08], [0, 0, s * 0.32]);
    k.put(g, k.box(0.1, 1.0, 0.055, 0.02, s < 0 ? b : a, { gloss: 0.3 }), [s * 0.2, 0.62, -0.05], [0, 0, s * 0.32]);
  }
}

/** A round medal: a gold rim round a coloured face, at (0, 0) facing +z. */
function medal(k: Kit, g: G, face: string, radius = 0.62) {
  k.put(g, k.cyl(radius, radius, 0.14, GOLD, gold), [0, 0, 0], [Math.PI / 2, 0, 0]);
  k.put(g, k.cyl(radius * 0.8, radius * 0.8, 0.16, face, { gloss: 0.6 }), [0, 0, 0.01], [Math.PI / 2, 0, 0]);
  k.put(g, k.torus(radius * 0.9, 0.04, '#FFE88A', Math.PI * 2, gold), [0, 0, 0.08]);
}

function book(k: Kit, parent: G, at: V3, scale: number) {
  const b = k.put(parent, k.group(), at, [0.35, 0, 0], scale);
  for (const s of [-1, 1]) {
    k.put(b, k.box(0.78, 0.6, 0.06, 0.03, '#E8505B', { gloss: 0.6 }), [s * 0.38, 0, -0.03], [0, s * 0.2, 0]);
    k.put(b, k.box(0.7, 0.54, 0.07, 0.03, '#FFFDF5', { gloss: 0.2 }), [s * 0.35, 0, 0.03], [0, s * 0.2, 0]);
  }
  k.put(b, k.sphere(0.09, '#5BC0EB', { gloss: 0.4 }), [-0.36, 0.06, 0.1], [0, 0, 0], [1, 1, 0.4]);
  k.put(b, k.star(0.1, 0.05, 0.03, GOLD, { gloss: 0.8 }), [0.36, 0.06, 0.1]);
}

function note(k: Kit, parent: G, at: V3, scale: number, colour: string) {
  const n = k.put(parent, k.group(), at, [0, 0, 0.15], scale);
  k.put(n, k.sphere(0.17, colour, { gloss: 0.8 }), [0, 0, 0], [0, 0, 0], [1.25, 0.95, 0.8]);
  k.put(n, k.cyl(0.04, 0.04, 0.62, colour, { gloss: 0.8 }), [0.17, 0.3, 0]);
  k.put(n, k.box(0.26, 0.1, 0.07, 0.03, colour, { gloss: 0.8 }), [0.27, 0.56, 0], [0, 0, -0.5]);
}

export function trophy(k: Kit, emblem: TrophyEmblem): G {
  const T = k.T;
  const g = k.group();
  switch (emblem) {
    case 'cup': {
      // the classic gold cup with handles, a pink star on its front
      pedestal(k, g);
      k.put(g, k.cyl(0.12, 0.2, 0.4, GOLD, gold), [0, -0.38, 0]);
      const cup = [[0, -0.2], [0.18, -0.18], [0.45, 0.05], [0.62, 0.45], [0.68, 0.85], [0.64, 0.9]].map(([x, y]) => new T.Vector2(x!, y!));
      k.put(g, new T.Mesh(new T.LatheGeometry(cup, k.seg.round * 2), k.mat(GOLD, { ...gold, doubleSide: true })));
      for (const s of [-1, 1]) k.put(g, k.torus(0.22, 0.06, GOLD, Math.PI * 1.2, gold), [s * 0.68, 0.48, 0], [0, 0, s > 0 ? -Math.PI * 0.6 : Math.PI * 1.6]);
      k.put(g, k.star(0.24, 0.11, 0.06, '#F2648E', { gloss: 0.8 }), [0, 0.42, 0.6], [-0.1, 0, 0]);
      break;
    }
    case 'starMedal': {
      // a big gold star hanging from a red and blue ribbon
      ribbon(k, g, '#E8505B', '#3E8EDE');
      k.put(g, k.star(0.72, 0.34, 0.16, GOLD, gold), [0, -0.25, 0.05]);
      k.put(g, k.star(0.34, 0.16, 0.1, '#FFE88A', gold), [0, -0.23, 0.2]);
      k.put(g, k.torus(0.1, 0.035, GOLD, Math.PI * 2, gold), [0, 0.5, 0]);
      break;
    }
    case 'letters': {
      // three toy letter blocks stacked on a pedestal: A, B (two bumps), C
      pedestal(k, g);
      const blocks: [string, number, number, number, string][] = [
        ['A', -0.34, -0.28, 0.12, '#E8505B'],
        ['B', 0.34, -0.28, -0.1, '#5BC0EB'],
        ['C', 0, 0.36, 0.05, '#FFCB2E'],
      ];
      for (const [letter, x, y, rot, colour] of blocks) {
        const b = k.put(g, k.group(), [x, y, 0], [0, rot, 0]);
        k.put(b, k.box(0.6, 0.6, 0.6, 0.1, colour, { gloss: 0.5 }));
        const face = k.put(b, k.group(), [0, 0, 0.31], [0, 0, 0], 0.62);
        const W = '#FFFFFF';
        if (letter === 'A') {
          bar(k, face, [-0.26, -0.34], [0, 0.34], 0.07, W);
          bar(k, face, [0.26, -0.34], [0, 0.34], 0.07, W);
          bar(k, face, [-0.13, -0.06], [0.13, -0.06], 0.06, W);
        } else if (letter === 'B') {
          bar(k, face, [-0.2, -0.34], [-0.2, 0.34], 0.07, W);
          k.put(face, k.torus(0.15, 0.065, W, Math.PI, { gloss: 0.6 }), [-0.08, 0.17, 0], [0, 0, -Math.PI / 2]);
          k.put(face, k.torus(0.17, 0.065, W, Math.PI, { gloss: 0.6 }), [-0.06, -0.17, 0], [0, 0, -Math.PI / 2]);
        } else {
          k.put(face, k.torus(0.26, 0.07, W, Math.PI * 1.45, { gloss: 0.6 }), [0.02, 0, 0], [0, 0, Math.PI * 0.28]);
        }
      }
      break;
    }
    case 'numbers': {
      // a gold trophy holding up a "20" made of rounded bars
      pedestal(k, g);
      k.put(g, k.cyl(0.12, 0.2, 0.36, GOLD, gold), [0, -0.38, 0]);
      k.put(g, k.box(1.2, 0.95, 0.24, 0.12, '#2C6CB0', { gloss: 0.6 }), [0, 0.32, 0]);
      k.put(g, k.box(1.08, 0.83, 0.26, 0.1, '#3E8EDE', { gloss: 0.5 }), [0, 0.32, 0.01]);
      digit(k, g, 2, '#FFFFFF', [-0.26, 0.32, 0.17]);
      digit(k, g, 0, '#FFFFFF', [0.26, 0.32, 0.17]);
      for (const s of [-1, 1]) k.put(g, k.sphere(0.1, GOLD, gold), [s * 0.66, 0.84, 0]);
      break;
    }
    case 'rainbow': {
      // a round badge with a rainbow and two little clouds
      medal(k, g, '#BFE6FF', 0.85);
      const COLS = ['#E8505B', '#FF9F1C', '#FFD23F', '#55B368', '#3E8EDE', '#8E6CEF'];
      COLS.forEach((c, i) => k.put(g, k.torus(0.56 - i * 0.07, 0.04, c, Math.PI, { gloss: 0.5 }), [0, -0.12, 0.12]));
      for (const s of [-1, 1]) {
        k.put(g, k.sphere(0.13, '#FFFFFF', { gloss: 0.3 }), [s * 0.36, -0.14, 0.18], [0, 0, 0], [1.3, 0.9, 0.6]);
        k.put(g, k.sphere(0.1, '#FFFFFF', { gloss: 0.3 }), [s * 0.5, -0.16, 0.16], [0, 0, 0], [1.2, 0.85, 0.6]);
      }
      break;
    }
    case 'crown': {
      // a gold crown set with a circle, a square, a triangle, a heart and a star
      const band = [[0.62, -0.5], [0.66, -0.15], [0.62, 0.1]].map(([x, y]) => new T.Vector2(x!, y!));
      k.put(g, new T.Mesh(new T.LatheGeometry(band, k.seg.round * 2), k.mat(GOLD, { ...gold, doubleSide: true })));
      k.put(g, k.torus(0.64, 0.06, '#FFE88A', Math.PI * 2, gold), [0, -0.5, 0], [Math.PI / 2, 0, 0]);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + Math.PI / 2;
        k.put(g, k.cone(0.15, 0.48, GOLD, gold), [Math.cos(a) * 0.6, 0.32, Math.sin(a) * 0.6]);
        k.put(g, k.sphere(0.08, '#FFE88A', gold), [Math.cos(a) * 0.6, 0.6, Math.sin(a) * 0.6]);
      }
      const front = (x: number, y: number) => [x, y, Math.sqrt(Math.max(0, 0.66 * 0.66 - x * x)) + 0.03] as V3;
      k.put(g, k.sphere(0.1, '#E8505B', { gloss: 0.9 }), front(0, -0.2), [0, 0, 0], [1, 1, 0.6]);
      k.put(g, k.box(0.17, 0.17, 0.08, 0.03, '#3E8EDE', { gloss: 0.9 }), front(-0.32, -0.22), [0, -0.5, 0.2]);
      k.put(g, k.cone(0.12, 0.2, '#55B368', { gloss: 0.9 }), front(0.32, -0.24), [0, 0.5, 0]);
      k.put(g, k.star(0.1, 0.05, 0.04, '#FF9F1C', { gloss: 0.9 }), front(-0.55, -0.24), [0, -1, 0]);
      k.put(g, k.sphere(0.07, '#F2648E', { gloss: 0.9 }), front(0.55, -0.24), [0, 1, 0], [1, 1, 0.6]);
      // a soft red cushion inside
      k.put(g, k.sphere(0.58, '#C0392B', { gloss: 0.2 }), [0, -0.05, 0], [0, 0, 0], [1, 0.4, 1]);
      break;
    }
    case 'storyStar': {
      // a big gold star with an open storybook in front, on a small stand
      k.put(g, k.box(1.0, 0.22, 0.7, 0.08, '#B07A47', { gloss: 0.4 }), [0, -0.95, 0]);
      k.put(g, k.cyl(0.1, 0.14, 0.4, GOLD, gold), [0, -0.68, 0]);
      k.put(g, k.star(0.82, 0.4, 0.18, GOLD, gold), [0, 0.12, -0.05]);
      book(k, g, [0, -0.18, 0.32], 0.75);
      break;
    }
    case 'rhymeStar': {
      // a big pink star with two music notes dancing in front
      k.put(g, k.box(1.0, 0.22, 0.7, 0.08, '#B07A47', { gloss: 0.4 }), [0, -0.95, 0]);
      k.put(g, k.cyl(0.1, 0.14, 0.4, GOLD, gold), [0, -0.68, 0]);
      k.put(g, k.star(0.82, 0.4, 0.18, '#FF7FA3', { gloss: 0.9 }), [0, 0.12, -0.05]);
      note(k, g, [-0.25, -0.12, 0.3], 0.9, '#8E6CEF');
      note(k, g, [0.3, 0.08, 0.28], 0.7, '#FFFFFF');
      break;
    }
    case 'forestMedal': {
      // a green medal with a round tree on it, hanging from a green ribbon
      ribbon(k, g, '#55B368', '#FFD23F');
      const m = k.put(g, k.group(), [0, -0.25, 0]);
      medal(k, m, '#DFF3C8', 0.66);
      k.put(m, k.box(0.1, 0.28, 0.08, 0.03, '#8B5A3C', { gloss: 0.3 }), [0, -0.22, 0.12]);
      for (const [x, y, r] of [[0, 0.08, 0.24], [-0.17, -0.04, 0.17], [0.17, -0.04, 0.17]] as const)
        k.put(m, k.sphere(r, '#55B368', { gloss: 0.5 }), [x, y, 0.14], [0, 0, 0], [1, 1, 0.5]);
      k.put(m, k.sphere(0.05, '#E8505B', { gloss: 0.8 }), [0.08, 0.14, 0.24]);
      k.put(m, k.sphere(0.045, '#E8505B', { gloss: 0.8 }), [-0.14, -0.02, 0.22]);
      k.put(g, k.torus(0.1, 0.035, GOLD, Math.PI * 2, gold), [0, 0.5, 0]);
      break;
    }
  }
  return g;
}
