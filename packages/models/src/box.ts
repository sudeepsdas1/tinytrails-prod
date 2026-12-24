// The wrapped gift box for the unboxing. `ribbon` goes from 0 (tied tight) to 3 (fallen off);
// `open` from 0 (closed) to 1 (lid lifted off and tipped away).
import type * as THREE_NS from 'three';
import type { Kit } from './kit';

export interface BoxLook {
  golden: boolean;
  ribbon: number;
  open: number;
}

export function giftBox(k: Kit, { golden, ribbon, open }: BoxLook): THREE_NS.Group {
  const g = k.group();
  const wrap = golden ? '#FFD23F' : '#E8505B';
  const band = golden ? '#E8505B' : '#FFD23F';
  const wm = golden ? { gloss: 1, metal: 0.65 } : { gloss: 0.6 };
  const bm = { gloss: 0.8, metal: golden ? 0 : 0.2 };
  // the box
  k.put(g, k.box(1.6, 1.2, 1.6, 0.12, wrap, wm), [0, -0.4, 0]);
  if (golden) for (const [x, y] of [[-0.45, -0.2], [0.5, -0.55], [-0.2, -0.75]]) k.put(g, k.star(0.1, 0.05, 0.02, '#FFFFFF', { gloss: 1 }), [x!, y!, 0.81]);
  else for (const [x, y] of [[-0.5, -0.15], [0.48, -0.65], [-0.25, -0.72], [0.45, -0.1]]) k.put(g, k.sphere(0.07, '#FFFFFF', { gloss: 0.5 }), [x!, y!, 0.8], [0, 0, 0], [1, 1, 0.3]);
  // the inside, seen once the lid is off
  k.put(g, k.box(1.42, 0.04, 1.42, 0.02, golden ? '#A87A14' : '#8A2532', { gloss: 0.1 }), [0, 0.205, 0]);
  // ribbon bands down the sides (they slide off as the ribbon loosens)
  const slide = Math.max(0, ribbon - 1) * 0.12;
  const bandsOn = ribbon < 3;
  if (bandsOn) {
    k.put(g, k.box(0.24, 1.22, 1.64, 0.04, band, bm), [0, -0.4 - slide, 0]);
    k.put(g, k.box(1.64, 1.22, 0.24, 0.04, band, bm), [0, -0.4 - slide, 0]);
  }
  // the lid, lifting and tipping away as it opens
  const lid = k.put(g, k.group(), [open * 1.25, 0.28 + Math.sin(open * Math.PI) * 0.55 + open * 0.05, -open * 0.3], [0, 0, -open * 0.75]);
  k.put(lid, k.box(1.74, 0.34, 1.74, 0.1, wrap, wm), [0, 0, 0]);
  if (bandsOn) {
    k.put(lid, k.box(0.26, 0.36, 1.78, 0.04, band, bm), [0, 0, 0]);
    k.put(lid, k.box(1.78, 0.36, 0.26, 0.04, band, bm), [0, 0, 0]);
  }
  // the bow: two loops and a knot; the loops droop as the ribbon loosens, then fall off
  if (ribbon < 3) {
    const droop = Math.min(ribbon, 2) * 0.45;
    for (const s of [-1, 1]) {
      k.put(lid, k.torus(0.27, 0.08, band, Math.PI * 2, bm), [s * 0.27, 0.32 - droop * 0.15, 0], [Math.PI / 2 - 0.2, s * (0.5 + droop), s * (0.25 + droop)], [1, 0.55, 1]);
      k.put(lid, k.box(0.14, 0.4 + droop * 0.4, 0.04, 0.03, band, bm), [s * 0.16, 0.05 - droop * 0.3, 0.84], [0, 0, s * (0.35 + droop * 0.4)]);
    }
    k.put(lid, k.sphere(0.13, band, bm), [0, 0.3, 0]);
  } else {
    // the ribbon lies in a loose heap beside the box
    k.put(g, k.torus(0.3, 0.07, band, Math.PI * 1.6, bm), [1.15, -0.95, 0.4], [Math.PI / 2, 0, 0.5], [1, 0.6, 1]);
  }
  return g;
}
