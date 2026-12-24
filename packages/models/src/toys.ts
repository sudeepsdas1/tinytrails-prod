// The 36 gift models, built from soft primitives. Each faces +z (towards the viewer), x is across.
// Style: rounded, chunky, toy-like, warm colours, friendly faces (never realistic or scary).
import type * as THREE_NS from 'three';
import type { Kit } from './kit';

type G = THREE_NS.Group;
const INK = '#2B2D42';
const WHITE = '#FFFFFF';
const TYRE = '#3A3D52';
const GLASS = '#BFE6F7';

// ------------------------------------------------------------------ teddies

interface TeddyLook {
  fur: string;
  belly: string;
  muzzle: string;
  ears: 'round' | 'long' | 'flap' | 'small';
  earColour?: string;
  innerEar?: string;
  bow?: string;
  /** dark patches around the eyes (panda) */
  patches?: string;
  limbs?: string;
  mane?: string;
  trunk?: boolean;
}

function teddy(k: Kit, l: TeddyLook): G {
  const g = k.group();
  const limbs = l.limbs ?? l.fur;
  // body and belly
  k.put(g, k.sphere(0.62, l.fur, { gloss: 0.15 }), [0, 0, 0], [0, 0, 0], [1, 1.08, 0.9]);
  k.put(g, k.sphere(0.42, l.belly, { gloss: 0.1 }), [0, -0.05, 0.26], [0, 0, 0], [1, 1.1, 0.55]);
  // legs and feet pads
  for (const s of [-1, 1]) {
    k.put(g, k.sphere(0.27, limbs, { gloss: 0.15 }), [s * 0.36, -0.56, 0.18], [0, 0, 0], [1, 0.85, 1.15]);
    k.put(g, k.sphere(0.15, l.belly, { gloss: 0.1 }), [s * 0.36, -0.6, 0.45], [0, 0, 0], [1, 1, 0.4]);
    k.put(g, k.capsule(0.15, 0.3, limbs, { gloss: 0.15 }), [s * 0.6, 0.12, 0.12], [0.3, 0, s * 0.7]);
  }
  // head
  const head = k.put(k.group() as G, k.group(), [0, 0.92, 0.02]);
  g.add(head);
  k.put(head, k.sphere(0.5, l.fur, { gloss: 0.15 }), [0, 0, 0], [0, 0, 0], [1.05, 0.95, 0.95]);
  if (l.mane) {
    const n = k.quality === 'render' ? 14 : 10;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      k.put(head, k.sphere(0.2, l.mane, { gloss: 0.1 }), [Math.cos(a) * 0.5, Math.sin(a) * 0.48, -0.08]);
    }
  }
  if (l.patches)
    for (const s of [-1, 1]) k.put(head, k.sphere(0.13, l.patches, { gloss: 0.2 }), [s * 0.17, 0.06, 0.4], [0, 0, s * -0.5], [1, 1.35, 0.5]);
  k.eyes(head, [0, 0.07, 0.45], 0.34, 0.06);
  // muzzle, nose, smile
  if (l.trunk) {
    k.put(head, k.tube([[0, -0.05, 0.42], [0, -0.2, 0.6], [0, -0.42, 0.62], [0, -0.55, 0.52]], 0.1, l.fur, { gloss: 0.15 }));
    k.put(head, k.sphere(0.1, l.muzzle, { gloss: 0.15 }), [0, -0.55, 0.52], [0, 0, 0], [1, 0.6, 1]);
  } else {
    k.put(head, k.sphere(0.2, l.muzzle, { gloss: 0.1 }), [0, -0.12, 0.38], [0, 0, 0], [1.2, 0.85, 0.7]);
    k.put(head, k.sphere(0.07, INK, { gloss: 0.9 }), [0, -0.05, 0.52], [0, 0, 0], [1.3, 0.9, 0.8]);
    k.put(head, k.torus(0.07, 0.016, INK, Math.PI), [0, -0.16, 0.51], [0, 0, Math.PI]);
  }
  // ears
  const ear = l.earColour ?? l.fur;
  for (const s of [-1, 1]) {
    if (l.ears === 'long') {
      k.put(head, k.capsule(0.1, 0.5, ear, { gloss: 0.15 }), [s * 0.2, 0.62, -0.02], [0, 0, s * -0.18], [1, 1, 0.6]);
      if (l.innerEar) k.put(head, k.capsule(0.055, 0.4, l.innerEar, { gloss: 0.1 }), [s * 0.2, 0.62, 0.04], [0, 0, s * -0.18], [1, 1, 0.4]);
    } else if (l.ears === 'flap') {
      k.put(head, k.sphere(0.34, ear, { gloss: 0.15 }), [s * 0.52, 0.02, -0.05], [0, s * 0.35, 0], [0.45, 1, 1]);
      if (l.innerEar) k.put(head, k.sphere(0.24, l.innerEar, { gloss: 0.1 }), [s * 0.56, 0.02, 0.02], [0, s * 0.35, 0], [0.3, 1, 0.9]);
    } else {
      const r = l.ears === 'small' ? 0.12 : 0.16;
      k.put(head, k.sphere(r, ear, { gloss: 0.15 }), [s * 0.34, 0.38, 0], [0, 0, 0], [1, 1, 0.6]);
      if (l.innerEar) k.put(head, k.sphere(r * 0.6, l.innerEar, { gloss: 0.1 }), [s * 0.34, 0.37, 0.07], [0, 0, 0], [1, 1, 0.4]);
    }
  }
  // a little bow tie
  if (l.bow) {
    for (const s of [-1, 1]) k.put(g, k.sphere(0.12, l.bow, { gloss: 0.6 }), [s * 0.12, 0.5, 0.42], [0, 0, s * 0.4], [1.3, 0.8, 0.5]);
    k.put(g, k.sphere(0.06, l.bow, { gloss: 0.6 }), [0, 0.5, 0.46]);
  }
  return g;
}

export const brownTeddy = (k: Kit) => teddy(k, { fur: '#B07A4F', belly: '#E8C9A4', muzzle: '#E8C9A4', ears: 'round', innerEar: '#E8C9A4', bow: '#55B368' });
export const pandaTeddy = (k: Kit) =>
  teddy(k, { fur: '#F7F4EE', belly: '#FFFFFF', muzzle: '#FFFFFF', ears: 'round', earColour: '#3A3D52', patches: '#3A3D52', limbs: '#3A3D52', bow: '#F2648E' });
export const bunnyTeddy = (k: Kit) => teddy(k, { fur: '#EDE6F2', belly: '#FFFFFF', muzzle: '#FFFFFF', ears: 'long', innerEar: '#F7B7C8', bow: '#5BC0EB' });
export const elephantTeddy = (k: Kit) => teddy(k, { fur: '#9DB4CC', belly: '#C9D8E6', muzzle: '#C9D8E6', ears: 'flap', innerEar: '#F2C6D2', trunk: true, bow: '#FFCB2E' });
export const lionTeddy = (k: Kit) => teddy(k, { fur: '#F2B544', belly: '#FBE3A9', muzzle: '#FBE3A9', ears: 'small', innerEar: '#FBE3A9', mane: '#C9772F', bow: '#F2648E' });
export const polarTeddy = (k: Kit) => teddy(k, { fur: '#F4F7FA', belly: '#FFFFFF', muzzle: '#FFFFFF', ears: 'small', innerEar: '#DCE6EE', bow: '#5BC0EB' });

// ------------------------------------------------------------------ vehicles

function wheel(k: Kit, r: number, w: number, hub = '#D9DDE4'): G {
  const g = k.group();
  k.put(g, k.cyl(r, r, w, TYRE, { gloss: 0.2 }), [0, 0, 0], [0, 0, Math.PI / 2]);
  k.put(g, k.cyl(r * 0.5, r * 0.5, w * 1.08, hub, { gloss: 0.7, metal: 0.3 }), [0, 0, 0], [0, 0, Math.PI / 2]);
  return g;
}

/** Pairs of wheels at each x along the length, `half` either side of the middle. */
function wheels(k: Kit, g: G, xs: number[], half: number, y: number, r: number, hub?: string) {
  for (const x of xs) for (const s of [-1, 1]) k.put(g, wheel(k, r, 0.22, hub), [x, y, s * half], [0, Math.PI / 2, 0]);
}

/** A car seen from the front-left, facing +x would hide the face, so vehicles face +z with length along x. */
function car(k: Kit, body: string, opts: { racing?: boolean; metal?: number }): G {
  const g = k.group();
  const m = { gloss: 0.8, metal: opts.metal ?? 0 };
  if (opts.racing) {
    k.put(g, k.box(2.2, 0.42, 1.0, 0.2, body, m), [0, 0, 0]);
    k.put(g, k.box(0.8, 0.36, 0.72, 0.18, GLASS, { gloss: 0.9 }), [-0.15, 0.32, 0]);
    k.put(g, k.box(0.16, 0.36, 1.0, 0.06, body, m), [-1.02, 0.36, 0]);
    k.put(g, k.box(0.36, 0.08, 1.1, 0.04, body, m), [-1.0, 0.56, 0]);
    k.put(g, k.cyl(0.18, 0.18, 0.04, WHITE), [0.35, 0.05, 0.5], [Math.PI / 2, 0, 0]);
    k.put(g, k.box(0.08, 0.14, 0.03, 0.02, INK), [0.35, 0.05, 0.53]);
    wheels(k, g, [0.7, -0.7], 0.55, -0.18, 0.26, '#FFD23F');
  } else {
    k.put(g, k.box(1.9, 0.55, 1.1, 0.24, body, m), [0, 0, 0]);
    k.put(g, k.box(1.1, 0.5, 1.0, 0.24, body, m), [-0.1, 0.45, 0]);
    for (const s of [-1, 1]) k.put(g, k.box(0.42, 0.3, 0.02, 0.06, GLASS, { gloss: 0.9 }), [-0.1 + s * 0.26, 0.5, 0.5]);
    k.put(g, k.box(0.02, 0.3, 0.8, 0.06, GLASS, { gloss: 0.9 }), [0.45, 0.5, 0]);
    for (const s of [-1, 1]) k.put(g, k.sphere(0.08, '#FFF3B0', { gloss: 0.9 }), [0.95, 0.05, s * 0.36]);
    wheels(k, g, [0.6, -0.6], 0.56, -0.25, 0.27);
  }
  return g;
}

export const redCar = (k: Kit) => car(k, '#E8505B', {});
export const goldCar = (k: Kit) => car(k, '#FFD23F', { racing: true, metal: 0.7 });

export function blueBus(k: Kit): G {
  const g = k.group();
  k.put(g, k.box(2.4, 1.05, 1.1, 0.26, '#4FA3E0', { gloss: 0.7 }), [0, 0.2, 0]);
  k.put(g, k.box(2.42, 0.16, 1.12, 0.06, '#FFFFFF', { gloss: 0.5 }), [0, -0.12, 0]);
  for (let i = 0; i < 4; i++) k.put(g, k.box(0.42, 0.32, 0.02, 0.07, GLASS, { gloss: 0.9 }), [-0.85 + i * 0.5, 0.42, 0.56]);
  k.put(g, k.box(0.02, 0.42, 0.8, 0.07, GLASS, { gloss: 0.9 }), [1.2, 0.4, 0]);
  for (const s of [-1, 1]) k.put(g, k.sphere(0.07, '#FFF3B0', { gloss: 0.9 }), [1.2, -0.05, s * 0.38]);
  wheels(k, g, [0.75, -0.75], 0.56, -0.36, 0.25);
  return g;
}

export function fireEngine(k: Kit): G {
  const g = k.group();
  k.put(g, k.box(2.4, 0.6, 1.1, 0.22, '#E8505B', { gloss: 0.8 }), [0, 0, 0]);
  k.put(g, k.box(0.8, 0.6, 1.05, 0.22, '#E8505B', { gloss: 0.8 }), [0.75, 0.5, 0]);
  k.put(g, k.box(0.02, 0.32, 0.8, 0.06, GLASS, { gloss: 0.9 }), [1.15, 0.55, 0]);
  k.put(g, k.box(0.4, 0.26, 0.02, 0.06, GLASS, { gloss: 0.9 }), [0.75, 0.56, 0.53]);
  k.put(g, k.sphere(0.13, '#5BC0EB', { gloss: 0.9 }), [0.75, 0.88, 0], [0, 0, 0], [1, 0.8, 1]);
  // ladder
  for (const s of [-1, 1]) k.put(g, k.box(1.5, 0.07, 0.07, 0.03, '#F4F7FA', { gloss: 0.6, metal: 0.3 }), [-0.35, 0.42, s * 0.24]);
  for (let i = 0; i < 6; i++) k.put(g, k.cyl(0.03, 0.03, 0.48, '#F4F7FA', { metal: 0.3 }), [-1.0 + i * 0.26, 0.42, 0], [Math.PI / 2, 0, 0]);
  k.put(g, k.box(2.42, 0.1, 1.12, 0.04, '#FFD23F', { gloss: 0.5 }), [0, -0.12, 0]);
  wheels(k, g, [0.75, -0.75], 0.56, -0.3, 0.27);
  return g;
}

export function greenTrain(k: Kit): G {
  const g = k.group();
  k.put(g, k.box(2.2, 0.3, 1.0, 0.1, '#3A9A5B', { gloss: 0.6 }), [0, -0.22, 0]);
  k.put(g, k.cyl(0.4, 0.4, 1.3, '#55B368', { gloss: 0.8 }), [0.35, 0.22, 0], [0, 0, Math.PI / 2]);
  k.put(g, k.cyl(0.42, 0.42, 0.06, '#FFD23F', { gloss: 0.7, metal: 0.4 }), [0.95, 0.22, 0], [0, 0, Math.PI / 2]);
  k.put(g, k.box(0.8, 0.95, 1.0, 0.18, '#55B368', { gloss: 0.8 }), [-0.62, 0.35, 0]);
  k.put(g, k.box(0.96, 0.14, 1.12, 0.06, '#E8505B', { gloss: 0.6 }), [-0.62, 0.86, 0]);
  k.put(g, k.box(0.36, 0.32, 0.02, 0.06, GLASS, { gloss: 0.9 }), [-0.62, 0.45, 0.51]);
  k.put(g, k.cyl(0.16, 0.12, 0.42, '#3A3D52', { gloss: 0.5 }), [0.7, 0.75, 0]);
  k.put(g, k.cyl(0.21, 0.21, 0.08, '#E8505B', { gloss: 0.6 }), [0.7, 0.98, 0]);
  wheels(k, g, [0.75, 0.15, -0.6], 0.5, -0.4, 0.22, '#FFD23F');
  return g;
}

export function autoRickshaw(k: Kit): G {
  const g = k.group();
  const green = '#3A9A5B';
  const yellow = '#FFCB2E';
  // the lower body and the nose
  k.put(g, k.box(1.7, 0.55, 1.1, 0.22, green, { gloss: 0.7 }), [-0.1, 0, 0]);
  k.put(g, k.box(0.6, 0.62, 0.86, 0.26, green, { gloss: 0.7 }), [0.8, 0.04, 0]);
  // the rounded yellow canopy sitting on the body, with open sides showing the dark seat
  k.put(g, k.box(1.55, 0.8, 1.16, 0.34, yellow, { gloss: 0.7 }), [-0.15, 0.62, 0]);
  for (const s of [-1, 1]) k.put(g, k.box(0.8, 0.42, 0.04, 0.12, '#3A3D52', { gloss: 0.3 }), [-0.25, 0.58, s * 0.57]);
  k.put(g, k.box(0.04, 0.42, 0.86, 0.1, GLASS, { gloss: 0.9 }), [0.63, 0.62, 0]);
  k.put(g, k.box(1.72, 0.08, 1.12, 0.03, '#FFFFFF', { gloss: 0.4 }), [-0.1, 0.25, 0]);
  k.put(g, k.sphere(0.09, '#FFF3B0', { gloss: 0.9 }), [1.1, 0.1, 0]);
  k.put(g, wheel(k, 0.24, 0.2), [0.85, -0.32, 0], [0, Math.PI / 2, 0]);
  for (const s of [-1, 1]) k.put(g, wheel(k, 0.26, 0.22), [-0.55, -0.3, s * 0.56], [0, Math.PI / 2, 0]);
  return g;
}

export function tricycle(k: Kit): G {
  const g = k.group();
  const frame = '#E8505B';
  k.put(g, wheel(k, 0.5, 0.14, '#FFCB2E'), [0.65, 0, 0], [0, Math.PI / 2, 0]);
  for (const s of [-1, 1]) k.put(g, wheel(k, 0.3, 0.14, '#FFCB2E'), [-0.75, -0.2, s * 0.45], [0, Math.PI / 2, 0]);
  k.put(g, k.cyl(0.05, 0.05, 1.0, '#C9D1DB', { metal: 0.5 }), [-0.75, -0.2, 0], [Math.PI / 2, 0, 0]);
  k.put(g, k.tube([[0.65, 0, 0], [0.2, 0.32, 0], [-0.4, 0.3, 0], [-0.75, -0.2, 0]], 0.07, frame, { gloss: 0.8 }));
  k.put(g, k.tube([[0.65, 0, 0], [0.58, 0.55, 0], [0.5, 0.85, 0]], 0.06, frame, { gloss: 0.8 }));
  k.put(g, k.cyl(0.05, 0.05, 0.8, '#C9D1DB', { metal: 0.5 }), [0.5, 0.85, 0], [Math.PI / 2, 0, 0]);
  for (const s of [-1, 1]) k.put(g, k.capsule(0.07, 0.14, '#3A3D52'), [0.5, 0.85, s * 0.42], [Math.PI / 2, 0, 0]);
  k.put(g, k.box(0.5, 0.12, 0.4, 0.06, '#3A3D52', { gloss: 0.4 }), [-0.3, 0.42, 0]);
  return g;
}

export function boat(k: Kit): G {
  const g = k.group();
  k.put(g, k.sphereSlice(1, '#E8505B', 0, Math.PI * 2, Math.PI / 2, Math.PI / 2, { gloss: 0.7, doubleSide: true }), [0, 0.1, 0], [0, 0, 0], [1.25, 0.6, 0.62]);
  k.put(g, k.cyl(0.62, 0.62, 0.06, '#FFFFFF', { gloss: 0.4 }), [0, 0.1, 0], [0, 0, 0], [2.0, 1, 1]);
  k.put(g, k.box(0.85, 0.55, 0.7, 0.16, '#FFFFFF', { gloss: 0.5 }), [-0.15, 0.42, 0]);
  for (const x of [-0.35, 0.05]) k.put(g, k.cyl(0.09, 0.09, 0.03, GLASS, { gloss: 0.9 }), [x, 0.46, 0.36], [Math.PI / 2, 0, 0]);
  k.put(g, k.cyl(0.13, 0.15, 0.4, '#FFCB2E', { gloss: 0.6 }), [0.15, 0.85, 0]);
  k.put(g, k.cyl(0.14, 0.14, 0.08, '#3A3D52'), [0.15, 1.06, 0]);
  k.put(g, k.torus(0.16, 0.05, '#FF9F1C'), [0.65, 0.32, 0.25], [0, 0.6, 0]);
  return g;
}

export function aeroplane(k: Kit): G {
  const g = k.group();
  k.put(g, k.capsule(0.4, 1.3, '#F4F7FA', { gloss: 0.7 }), [0, 0, 0], [0, 0, Math.PI / 2]);
  k.put(g, k.box(0.75, 0.12, 2.0, 0.06, '#E8505B', { gloss: 0.7 }), [0.05, -0.08, 0]);
  k.put(g, k.box(0.35, 0.06, 0.9, 0.03, '#E8505B', { gloss: 0.7 }), [-0.95, 0.05, 0]);
  k.put(g, k.box(0.4, 0.55, 0.08, 0.04, '#E8505B', { gloss: 0.7 }), [-0.9, 0.35, 0]);
  for (let i = 0; i < 3; i++) k.put(g, k.cyl(0.07, 0.07, 0.03, GLASS, { gloss: 0.9 }), [0.45 - i * 0.3, 0.12, 0.39], [Math.PI / 2, 0, 0]);
  k.put(g, k.cone(0.14, 0.22, '#FFCB2E', { gloss: 0.7 }), [1.1, 0, 0], [0, 0, -Math.PI / 2]);
  for (const a of [0, Math.PI / 2]) k.put(g, k.box(0.04, 0.8, 0.1, 0.02, '#3A3D52'), [1.18, 0, 0], [a, 0, 0]);
  return g;
}

export function rocket(k: Kit): G {
  const g = k.group();
  k.put(g, k.capsule(0.42, 1.0, '#F4F7FA', { gloss: 0.7 }), [0, 0.1, 0]);
  k.put(g, k.cone(0.42, 0.55, '#E8505B', { gloss: 0.7 }), [0, 1.0, 0]);
  k.put(g, k.cyl(0.17, 0.17, 0.06, '#5BC0EB', { gloss: 0.9 }), [0, 0.35, 0.4], [Math.PI / 2, 0, 0]);
  k.put(g, k.torus(0.17, 0.035, '#FFCB2E', Math.PI * 2, { metal: 0.5 }), [0, 0.35, 0.42]);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 2;
    k.put(g, k.box(0.42, 0.5, 0.08, 0.04, '#E8505B', { gloss: 0.7 }), [Math.cos(a) * 0.45, -0.45, Math.sin(a) * 0.45], [0, -a, 0]);
  }
  k.put(g, k.cone(0.2, 0.35, '#FFCB2E', { gloss: 0.5, opacity: 0.9 }), [0, -0.85, 0], [Math.PI, 0, 0]);
  return g;
}

// ------------------------------------------------------------------ round and simple toys

export function ball(k: Kit): G {
  const g = k.group();
  const colours = ['#E8505B', '#FFCB2E', '#5BC0EB', '#55B368', '#FF9F1C', '#B57EDC'];
  colours.forEach((c, i) => k.put(g, k.sphereSlice(1, c, (i / 6) * Math.PI * 2, Math.PI / 3, 0, Math.PI, { gloss: 0.8 })));
  k.put(g, k.sphere(0.12, WHITE, { gloss: 0.8 }), [0, 1.0, 0], [0, 0, 0], [1, 0.3, 1]);
  return g;
}

export function duck(k: Kit): G {
  const g = k.group();
  const y = '#FFD23F';
  k.put(g, k.sphere(0.7, y, { gloss: 0.8 }), [0, 0, 0], [0, 0, 0], [1.25, 0.85, 0.95]);
  k.put(g, k.cone(0.22, 0.45, y, { gloss: 0.8 }), [-0.85, 0.25, 0], [0, 0, 0.9]);
  k.put(g, k.sphere(0.45, y, { gloss: 0.8 }), [0.42, 0.72, 0]);
  k.put(g, k.sphere(0.2, '#FF9F1C', { gloss: 0.8 }), [0.82, 0.64, 0], [0, 0, 0], [1.4, 0.55, 1]);
  const face = k.group();
  k.put(g, face, [0.42, 0.72, 0], [0, 0.9, 0]);
  k.eyes(face, [0, 0.12, 0.4], 0.32, 0.06);
  k.put(g, k.sphere(0.28, '#FFC21A', { gloss: 0.7 }), [-0.05, 0.12, 0.55], [0, 0, 0.4], [1.2, 0.5, 0.4]);
  return g;
}

export function blocks(k: Kit): G {
  const g = k.group();
  const b = (c: string, x: number, y: number, z: number, r: number) => {
    const m = k.put(g, k.box(0.78, 0.78, 0.78, 0.12, c, { gloss: 0.4 }), [x, y, z], [0, r, 0]);
    k.put(m, k.box(0.46, 0.46, 0.06, 0.08, '#FFF8E7', { gloss: 0.3 }), [0, 0, 0.38]);
    return m;
  };
  b('#E8505B', -0.45, 0, 0.1, 0.2);
  b('#5BC0EB', 0.45, 0, -0.05, -0.25);
  b('#FFCB2E', 0, 0.8, 0.05, 0.1);
  return g;
}

export function xylophone(k: Kit): G {
  const g = k.group();
  for (const s of [-1, 1]) k.put(g, k.box(2.1, 0.16, 0.14, 0.06, '#C98B5A', { gloss: 0.4 }), [0, 0, s * 0.42], [0, s * 0.1, 0]);
  const colours = ['#E8505B', '#FF9F1C', '#FFCB2E', '#55B368', '#5BC0EB', '#B57EDC'];
  colours.forEach((c, i) => {
    const len = 1.15 - i * 0.1;
    k.put(g, k.box(0.26, 0.1, len, 0.05, c, { gloss: 0.7 }), [-0.8 + i * 0.32, 0.12, 0]);
  });
  for (const s of [-1, 1]) {
    const m = k.put(g, k.group(), [0.2 + s * 0.25, 0.32, 0.65], [0, 0, s * 0.3]);
    k.put(m, k.cyl(0.03, 0.03, 0.9, '#C98B5A'), [0, 0, 0], [Math.PI / 2 - 0.3, 0, 0]);
    k.put(m, k.sphere(0.09, '#E8505B', { gloss: 0.7 }), [0, 0.13, -0.43]);
  }
  return g;
}

export function rings(k: Kit): G {
  const g = k.group();
  k.put(g, k.cyl(0.6, 0.65, 0.18, '#C98B5A', { gloss: 0.4 }), [0, -0.9, 0]);
  k.put(g, k.cyl(0.08, 0.08, 1.6, '#C98B5A', { gloss: 0.4 }), [0, -0.1, 0]);
  const colours = ['#E8505B', '#FF9F1C', '#FFCB2E', '#55B368', '#5BC0EB'];
  colours.forEach((c, i) => k.put(g, k.torus(0.5 - i * 0.07, 0.14 - i * 0.01, c, Math.PI * 2, { gloss: 0.8 }), [0, -0.7 + i * 0.27, 0], [Math.PI / 2, 0, 0]));
  k.put(g, k.sphere(0.18, '#B57EDC', { gloss: 0.8 }), [0, 0.72, 0]);
  return g;
}

export function shapeSorter(k: Kit): G {
  const g = k.group();
  k.put(g, k.box(1.4, 1.1, 1.4, 0.2, '#5BC0EB', { gloss: 0.5 }), [0, 0, 0]);
  k.put(g, k.cyl(0.2, 0.2, 0.04, '#2F6D8E'), [-0.35, 0.55, 0.3]);
  k.put(g, k.box(0.36, 0.04, 0.36, 0.02, '#2F6D8E'), [0.35, 0.55, 0.3]);
  k.put(g, k.star(0.22, 0.1, 0.02, '#2F6D8E'), [0, 0.56, -0.35], [-Math.PI / 2, 0, 0]);
  k.put(g, k.cyl(0.2, 0.2, 0.3, '#E8505B', { gloss: 0.6 }), [-0.95, -0.4, 0.55]);
  k.put(g, k.box(0.36, 0.36, 0.36, 0.06, '#FFCB2E', { gloss: 0.6 }), [0.95, -0.37, 0.6], [0, 0.4, 0]);
  k.put(g, k.star(0.24, 0.11, 0.12, '#55B368', { gloss: 0.6 }), [0.1, -0.45, 0.95], [0.2, 0, 0]);
  return g;
}

export function wateringCan(k: Kit): G {
  const g = k.group();
  k.put(g, k.cyl(0.55, 0.6, 0.95, '#55B368', { gloss: 0.7 }), [0, 0, 0]);
  k.put(g, k.cyl(0.56, 0.56, 0.1, '#FFCB2E', { gloss: 0.6 }), [0, 0.48, 0]);
  k.put(g, k.tube([[0.4, -0.2, 0], [0.8, 0.15, 0], [1.1, 0.55, 0]], 0.08, '#55B368', { gloss: 0.7 }));
  k.put(g, k.cyl(0.17, 0.1, 0.18, '#FFCB2E', { gloss: 0.6 }), [1.14, 0.6, 0], [0, 0, -0.7]);
  k.put(g, k.torus(0.38, 0.07, '#55B368', Math.PI, { gloss: 0.7 }), [-0.2, 0.5, 0], [0, 0, 0.3]);
  k.put(g, k.sphere(0.13, '#FFFFFF', { gloss: 0.4 }), [-0.1, 0.05, 0.55], [0, 0, 0], [1, 1, 0.3]);
  return g;
}

export function spinningTop(k: Kit): G {
  const T = k.T;
  const g = k.group();
  const pts = [[0, -1], [0.18, -0.85], [0.75, -0.25], [0.85, 0], [0.75, 0.2], [0.3, 0.45], [0, 0.48]].map(([x, y]) => new T.Vector2(x!, y!));
  k.put(g, new T.Mesh(new T.LatheGeometry(pts, k.seg.round * 2), k.mat('#E8505B', { gloss: 0.8 })));
  k.put(g, k.torus(0.8, 0.06, '#FFCB2E', Math.PI * 2, { gloss: 0.8 }), [0, -0.05, 0], [Math.PI / 2, 0, 0]);
  k.put(g, k.torus(0.55, 0.05, '#5BC0EB', Math.PI * 2, { gloss: 0.8 }), [0, 0.28, 0], [Math.PI / 2, 0, 0]);
  k.put(g, k.cyl(0.09, 0.09, 0.5, '#C98B5A', { gloss: 0.4 }), [0, 0.7, 0]);
  k.put(g, k.sphere(0.12, '#C98B5A', { gloss: 0.4 }), [0, 0.95, 0]);
  return g;
}
