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
  /** rosy cheeks */
  cheeks?: string;
  /** a knitted scarf round the neck, with a hanging end */
  scarf?: [string, string];
  /** something held against the tummy */
  holds?: 'carrot';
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
  if (l.cheeks) for (const s of [-1, 1]) k.put(head, k.sphere(0.075, l.cheeks, { gloss: 0.1 }), [s * 0.27, -0.08, 0.4], [0, s * 0.5, 0], [1.2, 0.8, 0.4]);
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
  if (l.scarf) {
    const [a, b] = l.scarf;
    k.put(g, k.torus(0.4, 0.1, a, Math.PI * 2, { gloss: 0.15 }), [0, 0.52, 0.02], [Math.PI / 2 - 0.12, 0, 0], [1, 1, 1.1]);
    for (const t of [-1, 1]) k.put(g, k.torus(0.4, 0.035, b, Math.PI * 2, { gloss: 0.15 }), [0, 0.52 + t * 0.06, 0.03], [Math.PI / 2 - 0.12, 0, 0], [1.08, 1.08, 1]);
    const end = k.put(g, k.group(), [0.24, 0.36, 0.42], [0.25, 0, 0.18]);
    k.put(end, k.box(0.2, 0.46, 0.08, 0.04, a, { gloss: 0.15 }), [0, -0.12, 0]);
    for (const y of [-0.06, -0.24]) k.put(end, k.box(0.21, 0.05, 0.085, 0.02, b, { gloss: 0.15 }), [0, y, 0]);
    for (let i = 0; i < 3; i++) k.put(end, k.cyl(0.025, 0.02, 0.1, b), [-0.065 + i * 0.065, -0.39, 0]);
  }
  if (l.holds === 'carrot') {
    const c = k.put(g, k.group(), [0.05, -0.05, 0.6], [0, 0, -0.75]);
    k.put(c, k.cone(0.14, 0.7, '#FF8A1F', { gloss: 0.4 }), [0, 0, 0], [Math.PI, 0, 0]);
    for (let i = 0; i < 3; i++) k.put(c, k.torus(0.07 - i * 0.017, 0.008, '#E06A10'), [0, 0.12 - i * 0.15, 0], [Math.PI / 2, 0, 0]);
    for (const a of [-0.45, 0, 0.45]) k.put(c, k.capsule(0.04, 0.22, '#55B368', { gloss: 0.3 }), [Math.sin(a) * 0.07, 0.48, 0], [0, 0, a]);
    // the paws holding it
    for (const s of [-1, 1]) k.put(g, k.sphere(0.12, l.limbs ?? l.fur, { gloss: 0.15 }), [s * 0.2, -0.02, 0.62]);
  }
  // a little bow tie
  if (l.bow) {
    for (const s of [-1, 1]) k.put(g, k.sphere(0.12, l.bow, { gloss: 0.6 }), [s * 0.12, 0.5, 0.42], [0, 0, s * 0.4], [1.3, 0.8, 0.5]);
    k.put(g, k.sphere(0.06, l.bow, { gloss: 0.6 }), [0, 0.5, 0.46]);
  }
  return g;
}

const BLUSH = '#FF9EB5';
export const brownTeddy = (k: Kit) => teddy(k, { fur: '#B07A4F', belly: '#E8C9A4', muzzle: '#E8C9A4', ears: 'round', innerEar: '#E8C9A4', bow: '#55B368', cheeks: BLUSH });
export const pandaTeddy = (k: Kit) =>
  teddy(k, { fur: '#F7F4EE', belly: '#FFFFFF', muzzle: '#FFFFFF', ears: 'round', earColour: '#3A3D52', patches: '#3A3D52', limbs: '#3A3D52', bow: '#F2648E', cheeks: BLUSH });
export const bunnyTeddy = (k: Kit) =>
  teddy(k, { fur: '#F8DDEB', belly: '#FFFFFF', muzzle: '#FFFFFF', ears: 'long', innerEar: '#FF8FB1', bow: '#8E6CEF', cheeks: '#FF7FA3', holds: 'carrot' });
export const elephantTeddy = (k: Kit) => teddy(k, { fur: '#9DB4CC', belly: '#C9D8E6', muzzle: '#C9D8E6', ears: 'flap', innerEar: '#F2C6D2', trunk: true, bow: '#FFCB2E', cheeks: BLUSH });
export const lionTeddy = (k: Kit) => teddy(k, { fur: '#F2B544', belly: '#FBE3A9', muzzle: '#FBE3A9', ears: 'small', innerEar: '#FBE3A9', mane: '#C9772F', bow: '#F2648E', cheeks: BLUSH });
export const polarTeddy = (k: Kit) =>
  teddy(k, { fur: '#F4F7FA', belly: '#FFFFFF', muzzle: '#FFFFFF', ears: 'small', innerEar: '#FFC2D1', cheeks: BLUSH, scarf: ['#E8505B', '#FFFFFF'] });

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
function car(k: Kit, body: string, opts: { metal?: number }): G {
  const g = k.group();
  const m = { gloss: 0.8, metal: opts.metal ?? 0 };
  k.put(g, k.box(1.9, 0.55, 1.1, 0.24, body, m), [0, 0, 0]);
  k.put(g, k.box(1.1, 0.5, 1.0, 0.24, body, m), [-0.1, 0.45, 0]);
  for (const s of [-1, 1]) k.put(g, k.box(0.42, 0.3, 0.02, 0.06, GLASS, { gloss: 0.9 }), [-0.1 + s * 0.26, 0.5, 0.5]);
  k.put(g, k.box(0.02, 0.3, 0.8, 0.06, GLASS, { gloss: 0.9 }), [0.45, 0.5, 0]);
  for (const s of [-1, 1]) k.put(g, k.sphere(0.08, '#FFF3B0', { gloss: 0.9 }), [0.95, 0.05, s * 0.36]);
  wheels(k, g, [0.6, -0.6], 0.56, -0.25, 0.27);
  return g;
}

export const redCar = (k: Kit) => car(k, '#E8505B', {});

/** The grand prize: a gleaming gold racing car with a driver, a big spoiler and a number 1. */
export function goldCar(k: Kit): G {
  const g = k.group();
  const gold = '#FFCF33';
  const gm = { gloss: 1, metal: 0.6 };
  const red = '#E8505B';
  // the low body, the long nose and the side pods
  k.put(g, k.box(1.7, 0.36, 0.9, 0.17, gold, gm), [-0.15, 0, 0]);
  k.put(g, k.box(0.9, 0.26, 0.56, 0.12, gold, gm), [1.0, -0.04, 0]);
  k.put(g, k.sphere(0.14, gold, gm), [1.42, -0.05, 0], [0, 0, 0], [1.2, 0.9, 1.9]);
  for (const s of [-1, 1]) k.put(g, k.box(0.9, 0.28, 0.3, 0.13, gold, gm), [-0.25, -0.02, s * 0.5]);
  // a red stripe down the nose, the front wing and its end plates
  k.put(g, k.box(1.5, 0.03, 0.18, 0.012, red, { gloss: 0.8 }), [0.55, 0.12, 0]);
  k.put(g, k.box(0.3, 0.07, 1.4, 0.03, red, { gloss: 0.8 }), [1.5, -0.2, 0]);
  for (const s of [-1, 1]) k.put(g, k.box(0.34, 0.2, 0.05, 0.02, gold, gm), [1.5, -0.14, s * 0.7]);
  // the cockpit, the driver's red helmet with a visor, and the engine cover behind
  k.put(g, k.box(0.62, 0.06, 0.48, 0.03, INK, { gloss: 0.3 }), [0.02, 0.18, 0]);
  k.put(g, k.sphere(0.21, red, { gloss: 0.9 }), [-0.04, 0.36, 0]);
  k.put(g, k.sphereSlice(0.215, '#2E3A5C', -0.9, 1.8, Math.PI * 0.36, Math.PI * 0.2, { gloss: 1 }), [-0.04, 0.36, 0], [0, Math.PI / 2, 0]);
  k.put(g, k.torus(0.212, 0.02, WHITE), [-0.04, 0.36, 0], [0, 0, Math.PI / 2]);
  k.put(g, k.box(0.66, 0.34, 0.42, 0.15, gold, gm), [-0.56, 0.22, 0]);
  // the big rear spoiler on two struts
  for (const s of [-1, 1]) k.put(g, k.box(0.1, 0.36, 0.05, 0.02, INK, { gloss: 0.4 }), [-0.9, 0.45, s * 0.3]);
  k.put(g, k.box(0.4, 0.09, 1.35, 0.04, red, { gloss: 0.8 }), [-0.95, 0.66, 0]);
  for (const s of [-1, 1]) k.put(g, k.box(0.46, 0.34, 0.05, 0.02, gold, gm), [-0.95, 0.6, s * 0.69]);
  // a number 1 on a white badge on each side
  for (const s of [-1, 1]) {
    const b = k.put(g, k.group(), [0.45, 0.0, s * 0.455], [0, s > 0 ? 0 : Math.PI, 0]);
    k.put(b, k.cyl(0.16, 0.16, 0.03, WHITE, { gloss: 0.5 }), [0, 0, 0], [Math.PI / 2, 0, 0]);
    k.put(b, k.box(0.05, 0.2, 0.03, 0.01, INK), [0.01, 0, 0.02]);
    k.put(b, k.box(0.07, 0.04, 0.03, 0.01, INK), [-0.03, 0.07, 0.02], [0, 0, 0.6]);
    k.put(b, k.box(0.13, 0.035, 0.03, 0.01, INK), [0.01, -0.09, 0.02]);
  }
  // big wheels with red hubs, bigger at the back
  for (const s of [-1, 1]) {
    k.put(g, wheel(k, 0.36, 0.3, red), [-0.75, -0.06, s * 0.62], [0, Math.PI / 2, 0]);
    k.put(g, wheel(k, 0.3, 0.24, red), [0.98, -0.12, s * 0.6], [0, Math.PI / 2, 0]);
  }
  // sparkles
  for (const [x, y, z, r] of [[0.75, 0.62, 0.25, 0.13], [1.25, 0.38, -0.2, 0.08], [-0.35, 0.9, 0.3, 0.09]] as [number, number, number, number][])
    k.put(g, k.star(r, r * 0.45, r * 0.25, '#FFE680', { gloss: 0.9, metal: 0.3 }), [x, y, z], [0, 0.4, 0.2]);
  return g;
}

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

/** A yellow auto-rickshaw: one wheel at the front, two at the back, a canopy roof and open sides. */
export function autoRickshaw(k: Kit): G {
  const g = k.group();
  const yellow = '#FFC928';
  const ym = { gloss: 0.8 };
  const green = '#2F8F57';
  // the floor and the wide back with the rear seat
  k.put(g, k.box(1.25, 0.42, 1.15, 0.18, yellow, ym), [-0.42, -0.12, 0]);
  k.put(g, k.box(0.45, 0.14, 1.0, 0.06, '#B5452F', { gloss: 0.4 }), [-0.45, 0.16, 0]);
  k.put(g, k.box(0.14, 0.42, 1.0, 0.06, '#B5452F', { gloss: 0.4 }), [-0.66, 0.4, 0]);
  k.put(g, k.box(0.5, 0.06, 1.17, 0.02, green, ym), [-0.42, 0.06, 0]);
  // the narrow front: the nose over the front wheel, the front panel and the windscreen
  k.put(g, k.box(0.75, 0.32, 0.72, 0.15, yellow, ym), [0.45, -0.18, 0]);
  k.put(g, k.box(0.3, 0.72, 0.8, 0.14, yellow, ym), [0.62, 0.22, 0], [0, 0, -0.12]);
  k.put(g, k.box(0.05, 0.42, 0.72, 0.04, GLASS, { gloss: 1 }), [0.72, 0.74, 0], [0, 0, -0.18]);
  k.put(g, k.box(0.24, 0.06, 0.82, 0.03, green, ym), [0.66, 0.5, 0], [0, 0, -0.12]);
  k.put(g, k.sphere(0.11, '#FFF3B0', { gloss: 1 }), [0.84, -0.1, 0], [0, 0, 0], [0.7, 1, 1]);
  k.put(g, k.torus(0.11, 0.025, '#C9D1DB', Math.PI * 2, { metal: 0.5, gloss: 0.8 }), [0.86, -0.1, 0], [0, Math.PI / 2, 0]);
  // the curved green canopy roof, down to the back
  k.put(g, k.box(1.5, 0.16, 1.22, 0.08, green, ym), [-0.12, 1.06, 0]);
  k.put(g, k.box(0.26, 1.02, 1.22, 0.12, green, ym), [-0.86, 0.5, 0]);
  for (const s of [-1, 1]) k.put(g, k.box(0.5, 0.36, 0.06, 0.03, green, ym), [-0.62, 0.86, s * 0.59]);
  k.put(g, k.box(1.52, 0.05, 1.24, 0.02, yellow, ym), [-0.12, 0.97, 0]);
  // the pillars at the front corners and a handle bar
  for (const s of [-1, 1]) k.put(g, k.cyl(0.03, 0.03, 0.62, INK), [0.6, 0.68, s * 0.5]);
  k.put(g, k.cyl(0.025, 0.025, 0.5, '#C9D1DB', { metal: 0.5 }), [0.42, 0.42, 0], [Math.PI / 2, 0, 0]);
  // wheels: one in front, two behind
  k.put(g, wheel(k, 0.25, 0.2), [0.5, -0.36, 0], [0, Math.PI / 2, 0]);
  for (const s of [-1, 1]) k.put(g, wheel(k, 0.27, 0.22), [-0.55, -0.34, s * 0.6], [0, Math.PI / 2, 0]);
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

/** A chunky cartoon plane: fat body, big round windows, yellow wings and a spinning propeller. */
export function aeroplane(k: Kit): G {
  const g = k.group();
  const red = '#E8505B';
  const yellow = '#FFCB2E';
  const pm = { gloss: 0.8 };
  // the fat body, round at the nose, narrower at the tail
  k.put(g, k.sphere(0.5, red, pm), [0.35, 0, 0], [0, 0, 0], [1.25, 1, 1]);
  k.put(g, k.cyl(0.47, 0.2, 1.1, red, pm), [-0.6, 0.06, 0], [0, 0, -Math.PI / 2 - 0.12]);
  k.put(g, k.sphere(0.22, red, pm), [-1.15, 0.13, 0]);
  // the bubble cockpit and round windows
  k.put(g, k.sphere(0.26, GLASS, { gloss: 1 }), [0.35, 0.4, 0], [0, 0, 0], [1.3, 0.9, 1]);
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++)
    k.put(g, k.cyl(0.1, 0.1, 0.04, GLASS, { gloss: 1 }), [-0.3 - i * 0.32, 0.12, s * 0.44], [Math.PI / 2, 0, 0]);
  // wings, tailplane and fin
  k.put(g, k.box(0.75, 0.13, 2.7, 0.06, yellow, pm), [0.2, -0.08, 0]);
  for (const s of [-1, 1]) k.put(g, k.star(0.11, 0.05, 0.03, WHITE, { gloss: 0.5 }), [0.2, 0.0, s * 1.0], [-Math.PI / 2, 0, 0]);
  k.put(g, k.box(0.32, 0.08, 0.95, 0.04, yellow, pm), [-1.12, 0.14, 0]);
  k.put(g, k.box(0.38, 0.5, 0.08, 0.04, yellow, pm), [-1.12, 0.42, 0], [0, 0, 0.25]);
  // the nose cone and a big three-blade propeller
  k.put(g, k.sphere(0.16, WHITE, { gloss: 0.8 }), [0.98, 0, 0], [0, 0, 0], [1.2, 1, 1]);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    k.put(g, k.capsule(0.07, 0.42, INK, { gloss: 0.5 }), [1.08, Math.cos(a) * 0.3, Math.sin(a) * 0.3], [a, 0, 0], [1, 1, 0.45]);
  }
  // little wheels
  for (const s of [-1, 1]) {
    k.put(g, k.cyl(0.025, 0.025, 0.3, INK), [0.4, -0.45, s * 0.22], [s * 0.3, 0, 0]);
    k.put(g, wheel(k, 0.12, 0.08), [0.4, -0.6, s * 0.27], [0, Math.PI / 2, 0]);
  }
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

/** A pull-along xylophone: a tilted bar deck on a little red cart with wheels, two mallets on top. */
export function xylophone(k: Kit): G {
  const g = k.group();
  const wood = '#F2B661';
  // the cart with four yellow-hubbed wheels and a pull string with a bead
  k.put(g, k.box(2.0, 0.24, 1.1, 0.1, '#E8505B', { gloss: 0.7 }), [0, -0.42, 0]);
  for (const x of [-0.72, 0.72]) for (const s of [-1, 1]) k.put(g, wheel(k, 0.2, 0.12, '#FFCB2E'), [x, -0.6, s * 0.58], [0, Math.PI / 2, 0]);
  k.put(g, k.tube([[1.0, -0.45, 0], [1.25, -0.62, 0.1], [1.4, -0.75, 0.25]], 0.02, '#FFFFFF'));
  k.put(g, k.sphere(0.1, '#5BC0EB', { gloss: 0.8 }), [1.42, -0.78, 0.27]);
  // the deck, leaning back so the bars face the viewer
  const deck = k.put(g, k.group(), [0, -0.05, 0], [0.55, 0, 0]);
  for (const s of [-1, 1]) k.put(deck, k.box(2.1, 0.18, 0.16, 0.07, wood, { gloss: 0.4 }), [0, 0, s * 0.52], [0, s * 0.08, 0]);
  const colours = ['#E8505B', '#FF9F1C', '#FFCB2E', '#55B368', '#5BC0EB', '#8E6CEF', '#F2648E'];
  colours.forEach((c, i) => {
    const len = 1.3 - i * 0.07;
    const x = -0.84 + i * 0.28;
    k.put(deck, k.box(0.24, 0.13, len, 0.05, c, { gloss: 0.9 }), [x, 0.14, 0]);
    for (const s of [-1, 1]) k.put(deck, k.sphere(0.035, '#E9EDF2', { gloss: 0.8, metal: 0.6 }), [x, 0.21, s * (len / 2 - 0.12)]);
  });
  for (const x of [-0.75, 0.75]) k.put(g, k.box(0.12, 0.5, 0.12, 0.04, wood, { gloss: 0.4 }), [x, -0.22, -0.35]);
  // two mallets crossed on the bars
  for (const s of [-1, 1]) {
    const m = k.put(g, k.group(), [0.05 + s * 0.3, 0.32, 0.25], [0, s * 0.55, 0]);
    k.put(m, k.cyl(0.035, 0.035, 1.0, wood, { gloss: 0.4 }), [0, 0, 0], [Math.PI / 2, 0, 0]);
    k.put(m, k.sphere(0.13, s > 0 ? '#E8505B' : '#5BC0EB', { gloss: 0.9 }), [0, 0, 0.52]);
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

/** A shape sorter: a bright cube with coloured shape holes and big chunky shapes, one dropping in. */
export function shapeSorter(k: Kit): G {
  const g = k.group();
  const hole = '#244A63';
  // the cube with a white frame on its edges and a yellow lid
  k.put(g, k.box(1.3, 1.1, 1.3, 0.16, '#5BC0EB', { gloss: 0.7 }), [0, -0.3, 0]);
  k.put(g, k.box(1.4, 0.18, 1.4, 0.08, '#FFCB2E', { gloss: 0.8 }), [0, 0.32, 0]);
  k.put(g, k.box(1.36, 0.1, 1.36, 0.04, WHITE, { gloss: 0.5 }), [0, -0.82, 0]);
  // holes on the lid: circle, square, star, each with a coloured rim
  k.put(g, k.cyl(0.17, 0.17, 0.02, hole), [-0.35, 0.415, 0.28]);
  k.put(g, k.torus(0.18, 0.035, '#E8505B', Math.PI * 2, { gloss: 0.8 }), [-0.35, 0.42, 0.28], [Math.PI / 2, 0, 0]);
  k.put(g, k.box(0.32, 0.02, 0.32, 0.01, hole), [0.35, 0.415, 0.28]);
  k.put(g, k.star(0.2, 0.09, 0.01, hole), [0.0, 0.42, -0.3], [-Math.PI / 2, 0, 0]);
  // a circle hole on the front face, and a triangle on the side
  k.put(g, k.cyl(0.24, 0.24, 0.02, hole), [0, -0.3, 0.655], [Math.PI / 2, 0, 0]);
  k.put(g, k.torus(0.25, 0.045, '#55B368', Math.PI * 2, { gloss: 0.8 }), [0, -0.3, 0.66]);
  k.put(g, k.mesh(new k.T.CylinderGeometry(0.24, 0.24, 0.02, 3), hole), [0.655, -0.3, 0], [0, 0, Math.PI / 2]);
  // the chunky shapes: a green star dropping into its hole, a red cylinder, a yellow cube, a purple triangle
  k.put(g, k.star(0.24, 0.11, 0.12, '#55B368', { gloss: 0.8 }), [0.0, 0.85, -0.25], [-Math.PI / 2 + 0.4, 0.2, 0.3]);
  k.put(g, k.cyl(0.24, 0.24, 0.3, '#E8505B', { gloss: 0.8 }), [-0.98, -0.7, 0.55]);
  k.put(g, k.box(0.42, 0.42, 0.42, 0.08, '#FF9F1C', { gloss: 0.8 }), [0.98, -0.65, 0.62], [0, 0.4, 0]);
  k.put(g, k.mesh(new k.T.CylinderGeometry(0.28, 0.28, 0.24, 3), '#8E6CEF', { gloss: 0.8 }), [0.2, -0.75, 1.05], [Math.PI / 2, Math.PI, 0]);
  return g;
}

/** A pink watering can with a happy face, white flowers, a sprinkler rose and a few water drops. */
export function wateringCan(k: Kit): G {
  const g = k.group();
  const pink = '#FF6F91';
  const pm = { gloss: 0.8 };
  // a round, chubby body with a yellow rim and top
  k.put(g, k.sphere(0.62, pink, pm), [0, -0.1, 0], [0, 0, 0], [1, 0.9, 0.95]);
  k.put(g, k.cyl(0.36, 0.42, 0.22, pink, pm), [0, 0.42, 0]);
  k.put(g, k.torus(0.36, 0.06, '#FFCB2E', Math.PI * 2, pm), [0, 0.53, 0], [Math.PI / 2, 0, 0]);
  k.put(g, k.cyl(0.33, 0.33, 0.04, '#3BA0D8', { gloss: 1 }), [0, 0.5, 0]);
  // the handle over the top and the spout with its sprinkler rose
  k.put(g, k.torus(0.42, 0.075, '#FFCB2E', Math.PI, pm), [-0.25, 0.42, 0], [0, 0, 0.35]);
  k.put(g, k.tube([[0.45, -0.25, 0], [0.8, 0.0, 0], [1.05, 0.45, 0]], 0.09, pink, pm));
  k.put(g, k.cyl(0.24, 0.1, 0.24, '#FFCB2E', pm), [1.1, 0.55, 0], [0, 0, -0.6]);
  k.put(g, k.cyl(0.24, 0.24, 0.03, '#FFE58A', pm), [1.18, 0.66, 0], [0, 0, -0.6]);
  // a happy face
  k.eyes(g, [0.05, 0.0, 0.56], 0.32, 0.06);
  k.put(g, k.torus(0.09, 0.02, INK, Math.PI), [0.05, -0.14, 0.58], [0, 0, Math.PI]);
  for (const s of [-1, 1]) k.put(g, k.sphere(0.06, '#FFB3C6', { gloss: 0.1 }), [0.05 + s * 0.27, -0.1, 0.52], [0, s * 0.5, 0], [1.2, 0.8, 0.4]);
  // white flowers on the side
  for (const [x, y, z, r] of [[-0.42, 0.12, 0.38, 0.09], [-0.5, -0.32, 0.3, 0.07]] as [number, number, number, number][]) {
    const f = k.put(g, k.group(), [x, y, z], [0, -0.85, 0]);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      k.put(f, k.sphere(r, WHITE, { gloss: 0.3 }), [Math.cos(a) * r * 1.2, Math.sin(a) * r * 1.2, 0], [0, 0, 0], [1, 1, 0.35]);
    }
    k.put(f, k.sphere(r * 0.8, '#FFCB2E', { gloss: 0.5 }), [0, 0, r * 0.2], [0, 0, 0], [1, 1, 0.5]);
  }
  // water drops falling from the rose
  for (const [x, y] of [[1.35, 0.5], [1.48, 0.22], [1.3, 0.05]])
    k.put(g, k.sphere(0.07, '#5BC0EB', { gloss: 1, opacity: 0.85 }), [x!, y!, 0], [0, 0, 0], [1, 1.35, 1]);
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
