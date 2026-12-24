// More gift models (see toys.ts for the style notes).
import type * as THREE_NS from 'three';
import type { Kit } from './kit';

type G = THREE_NS.Group;
const INK = '#2B2D42';
const WHITE = '#FFFFFF';

export function toyPhone(k: Kit): G {
  const g = k.group();
  k.put(g, k.box(1.5, 0.75, 1.1, 0.3, '#E8505B', { gloss: 0.7 }), [0, -0.3, 0]);
  k.put(g, k.cyl(0.38, 0.38, 0.06, '#FFF8E7', { gloss: 0.4 }), [0, -0.2, 0.56], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    k.put(g, k.cyl(0.05, 0.05, 0.04, INK), [Math.cos(a) * 0.25, -0.2 + Math.sin(a) * 0.25, 0.6], [Math.PI / 2, 0, 0]);
  }
  // the handset resting on top
  k.put(g, k.capsule(0.12, 1.0, '#E8505B', { gloss: 0.7 }), [0, 0.3, 0], [0, 0, Math.PI / 2]);
  for (const s of [-1, 1]) k.put(g, k.sphere(0.24, '#E8505B', { gloss: 0.7 }), [s * 0.62, 0.22, 0], [0, 0, 0], [1, 0.7, 1]);
  k.put(g, k.tube([[-0.75, -0.3, -0.5], [-1.0, -0.1, -0.6], [-0.9, 0.2, -0.3], [-0.62, 0.22, 0]], 0.04, '#FFCB2E', { gloss: 0.5 }));
  return g;
}

export function drum(k: Kit): G {
  const g = k.group();
  k.put(g, k.cyl(0.85, 0.85, 0.9, '#E8505B', { gloss: 0.6 }), [0, 0, 0]);
  k.put(g, k.cyl(0.86, 0.86, 0.03, '#FFF8E7', { gloss: 0.2 }), [0, 0.46, 0]);
  for (const y of [0.45, -0.45]) k.put(g, k.torus(0.86, 0.07, '#FFCB2E', Math.PI * 2, { gloss: 0.7, metal: 0.3 }), [0, y, 0], [Math.PI / 2, 0, 0]);
  const n = 8;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    k.put(g, k.cyl(0.025, 0.025, 0.95, WHITE), [Math.cos(a) * 0.87, 0, Math.sin(a) * 0.87], [0, 0, (i % 2 ? 1 : -1) * 0.5]);
  }
  for (const s of [-1, 1]) {
    k.put(g, k.cyl(0.04, 0.04, 1.2, '#C98B5A'), [s * 0.25, 0.72, 0.1], [0.2, 0, s * 1.1]);
    k.put(g, k.sphere(0.1, '#FFF8E7', { gloss: 0.4 }), [s * 0.78, 0.92, 0.18]);
  }
  return g;
}

export function kite(k: Kit): G {
  const T = k.T;
  const g = k.group();
  const quad = (c: string, a: [number, number], b: [number, number]) => {
    const s = new T.Shape();
    s.moveTo(0, 0);
    s.lineTo(a[0], a[1]);
    s.lineTo(b[0], b[1]);
    s.closePath();
    const geo = new T.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 });
    return k.put(g, new T.Mesh(geo, k.mat(c, { gloss: 0.6 })), [0, 0.3, 0]);
  };
  quad('#E8505B', [0, 0.9], [-0.6, 0]);
  quad('#FFCB2E', [0, 0.9], [0.6, 0]);
  quad('#5BC0EB', [-0.6, 0], [0, -1.1]);
  quad('#55B368', [0.6, 0], [0, -1.1]);
  k.put(g, k.tube([[0, -0.8, 0], [0.2, -1.1, 0.05], [-0.1, -1.4, 0.05], [0.15, -1.75, 0.05]], 0.02, INK));
  for (const [x, y, c] of [[0.15, -1.15, '#B57EDC'], [-0.05, -1.45, '#FF9F1C'], [0.12, -1.72, '#E8505B']] as [number, number, string][])
    for (const s of [-1, 1]) k.put(g, k.sphere(0.08, c, { gloss: 0.5 }), [x + s * 0.08, y, 0.05], [0, 0, s * 0.5], [1.4, 0.6, 0.5]);
  return g;
}

export function bubbleWand(k: Kit): G {
  const g = k.group();
  k.put(g, k.cyl(0.06, 0.06, 1.4, '#B57EDC', { gloss: 0.7 }), [-0.4, -0.5, 0], [0, 0, 0.3]);
  k.put(g, k.torus(0.35, 0.06, '#B57EDC', Math.PI * 2, { gloss: 0.7 }), [-0.17, 0.5, 0], [0, 0, 0.3]);
  k.put(g, k.cyl(0.33, 0.33, 0.005, '#E0F4FF', { opacity: 0.45, gloss: 1 }), [-0.17, 0.5, 0], [Math.PI / 2, 0, 0.3]);
  for (const [x, y, r] of [[0.45, 0.85, 0.28], [0.75, 0.35, 0.18], [0.35, 0.15, 0.12], [0.85, 0.9, 0.12]] as [number, number, number][]) {
    k.put(g, k.sphere(r, '#DDF3FF', { opacity: 0.38, gloss: 1 }), [x, y, 0.1]);
    k.put(g, k.sphere(r * 0.22, WHITE, { gloss: 0 }), [x - r * 0.4, y + r * 0.4, 0.1 + r * 0.8]);
  }
  return g;
}

export function puzzleBox(k: Kit): G {
  const g = k.group();
  k.put(g, k.box(1.6, 0.5, 1.2, 0.12, '#FF9F1C', { gloss: 0.5 }), [0, -0.2, 0]);
  const piece = (c: string, x: number, z: number, r: number) => {
    const p = k.put(g, k.group(), [x, 0.12, z], [0, r, 0]);
    k.put(p, k.box(0.5, 0.12, 0.5, 0.05, c, { gloss: 0.5 }));
    k.put(p, k.cyl(0.1, 0.1, 0.12, c, { gloss: 0.5 }), [0.27, 0, 0]);
    k.put(p, k.cyl(0.1, 0.1, 0.12, c, { gloss: 0.5 }), [0, 0, 0.27]);
  };
  piece('#E8505B', -0.4, -0.15, 0.2);
  piece('#5BC0EB', 0.3, -0.2, -0.3);
  piece('#55B368', -0.05, 0.3, 0.6);
  piece('#FFCB2E', 0.75, 0.55, 1.0);
  return g;
}

export function teaSet(k: Kit): G {
  const g = k.group();
  const pot = '#F7B7C8';
  k.put(g, k.sphere(0.6, pot, { gloss: 0.8 }), [-0.35, 0, 0], [0, 0, 0], [1, 0.85, 1]);
  k.put(g, k.cyl(0.3, 0.38, 0.16, pot, { gloss: 0.8 }), [-0.35, 0.5, 0]);
  k.put(g, k.sphere(0.1, WHITE, { gloss: 0.8 }), [-0.35, 0.64, 0]);
  k.put(g, k.tube([[0.15, -0.05, 0], [0.45, 0.1, 0], [0.6, 0.35, 0]], 0.07, pot, { gloss: 0.8 }));
  k.put(g, k.torus(0.25, 0.06, pot, Math.PI * 1.3, { gloss: 0.8 }), [-0.95, 0.05, 0], [0, 0, Math.PI * 0.35]);
  for (const [x, y] of [[-0.55, 0.1], [-0.15, -0.15]]) k.put(g, k.sphere(0.08, WHITE, { gloss: 0.4 }), [x!, y!, 0.55], [0, 0, 0], [1, 1, 0.3]);
  // cup and saucer
  k.put(g, k.cyl(0.42, 0.42, 0.05, WHITE, { gloss: 0.7 }), [0.75, -0.5, 0.45]);
  k.put(g, k.cyl(0.26, 0.18, 0.3, '#5BC0EB', { gloss: 0.8 }), [0.75, -0.32, 0.45]);
  k.put(g, k.torus(0.1, 0.035, '#5BC0EB', Math.PI * 1.4, { gloss: 0.8 }), [1.02, -0.3, 0.45], [0, 0, -Math.PI * 0.7]);
  return g;
}

export function rattle(k: Kit): G {
  const g = k.group();
  k.put(g, k.capsule(0.12, 0.9, '#FFCB2E', { gloss: 0.7 }), [0, -0.55, 0], [0, 0, 0.25]);
  k.put(g, k.torus(0.16, 0.05, '#E8505B', Math.PI * 2, { gloss: 0.7 }), [0.17, -1.15, 0], [Math.PI / 2, 0, 0.25]);
  k.put(g, k.sphere(0.55, '#5BC0EB', { gloss: 0.8 }), [-0.2, 0.45, 0]);
  k.put(g, k.torus(0.55, 0.06, '#FFCB2E', Math.PI * 2, { gloss: 0.8 }), [-0.2, 0.45, 0], [Math.PI / 2, 0, 0.25]);
  for (const [x, y, c] of [[-0.45, 0.65, '#E8505B'], [0.05, 0.7, '#55B368'], [-0.25, 0.2, '#FFFFFF']] as [number, number, string][])
    k.put(g, k.sphere(0.1, c, { gloss: 0.6 }), [x, y, 0.48], [0, 0, 0], [1, 1, 0.4]);
  return g;
}

export function bucketSpade(k: Kit): G {
  const g = k.group();
  k.put(g, k.cyl(0.62, 0.48, 1.0, '#FF9F1C', { gloss: 0.7, open: true, doubleSide: true }), [-0.3, 0, 0]);
  k.put(g, k.cyl(0.48, 0.48, 0.02, '#FF9F1C', { gloss: 0.7 }), [-0.3, -0.5, 0]);
  k.put(g, k.torus(0.62, 0.05, '#FFCB2E', Math.PI * 2, { gloss: 0.7 }), [-0.3, 0.5, 0], [Math.PI / 2, 0, 0]);
  k.put(g, k.torus(0.6, 0.035, '#FFCB2E', Math.PI, { gloss: 0.7 }), [-0.3, 0.5, 0], [0, 0, 0]);
  k.put(g, k.cyl(0.55, 0.55, 0.05, '#F3D9A4', { gloss: 0.1 }), [-0.3, 0.38, 0]);
  // spade
  k.put(g, k.cyl(0.05, 0.05, 1.1, '#5BC0EB', { gloss: 0.7 }), [0.55, -0.05, 0.25], [0, 0, -0.35]);
  k.put(g, k.box(0.42, 0.5, 0.06, 0.12, '#5BC0EB', { gloss: 0.7 }), [0.78, -0.62, 0.25], [0, 0, -0.35]);
  k.put(g, k.capsule(0.07, 0.2, '#5BC0EB', { gloss: 0.7 }), [0.36, 0.5, 0.25], [0, 0, Math.PI / 2 - 0.35]);
  return g;
}

export function toyPiano(k: Kit): G {
  const g = k.group();
  k.put(g, k.box(2.0, 0.85, 1.0, 0.18, '#E8505B', { gloss: 0.7 }), [0, 0.1, -0.1]);
  k.put(g, k.box(1.8, 0.14, 0.45, 0.04, WHITE, { gloss: 0.5 }), [0, -0.05, 0.42]);
  for (let i = 0; i < 7; i++) k.put(g, k.box(0.02, 0.15, 0.44, 0.005, '#D9DDE4'), [-0.77 + i * 0.257, -0.04, 0.43]);
  for (const i of [0, 1, 3, 4, 5]) k.put(g, k.box(0.12, 0.12, 0.26, 0.03, INK, { gloss: 0.6 }), [-0.77 + 0.128 + i * 0.257, 0.06, 0.32]);
  for (const s of [-1, 1]) k.put(g, k.cyl(0.08, 0.1, 0.4, '#C98B5A'), [s * 0.8, -0.5, 0.1]);
  for (let i = 0; i < 3; i++) k.put(g, k.sphere(0.07, '#FFCB2E', { gloss: 0.8 }), [-0.3 + i * 0.3, 0.38, 0.4]);
  return g;
}

export function dinosaur(k: Kit): G {
  const g = k.group();
  const c = '#7BD389';
  k.put(g, k.sphere(0.65, c, { gloss: 0.5 }), [0, 0, 0], [0, 0, 0], [1.3, 0.9, 0.85]);
  k.put(g, k.sphere(0.4, '#CDEFC9', { gloss: 0.3 }), [0.15, -0.1, 0.38], [0, 0, 0], [1.4, 1, 0.5]);
  k.put(g, k.tube([[0.6, 0.2, 0], [0.85, 0.65, 0], [0.9, 0.95, 0]], 0.22, c, { gloss: 0.5 }));
  k.put(g, k.sphere(0.36, c, { gloss: 0.5 }), [1.0, 1.1, 0], [0, 0, 0], [1.3, 0.95, 1]);
  const face = k.put(g, k.group(), [1.0, 1.1, 0], [0, 0.6, 0]);
  k.eyes(face, [0.05, 0.1, 0.3], 0.3, 0.055);
  k.put(face, k.torus(0.08, 0.018, INK, Math.PI), [0.1, -0.08, 0.33], [0, 0, Math.PI]);
  k.put(g, k.tube([[-0.7, 0, 0], [-1.1, -0.1, 0], [-1.45, -0.35, 0]], 0.18, c, { gloss: 0.5 }));
  for (let i = 0; i < 5; i++) k.put(g, k.cone(0.1, 0.22, '#FFCB2E', { gloss: 0.5 }), [-0.7 + i * 0.32, 0.6 - Math.abs(i - 1.5) * 0.06, 0], [0, 0, 0]);
  for (const [x, z] of [[-0.4, 0.3], [0.4, 0.3], [-0.4, -0.3], [0.4, -0.3]]) k.put(g, k.cyl(0.17, 0.19, 0.4, c, { gloss: 0.5 }), [x!, -0.6, z!]);
  return g;
}

export function starWand(k: Kit): G {
  const g = k.group();
  k.put(g, k.cyl(0.06, 0.06, 1.5, '#B57EDC', { gloss: 0.8 }), [0.2, -0.5, 0], [0, 0, -0.2]);
  k.put(g, k.star(0.6, 0.3, 0.12, '#FFD23F', { gloss: 1, metal: 0.6 }), [0.05, 0.5, 0], [0, 0, -0.2]);
  for (const [c, a] of [['#F2648E', -0.4], ['#5BC0EB', 0.1]] as [string, number][])
    k.put(g, k.tube([[0.05, 0.15, 0], [0.25 + a, -0.05, 0.1], [0.1 + a, -0.35, 0.15], [0.3 + a, -0.6, 0.1]], 0.03, c, { gloss: 0.6 }));
  for (const [x, y] of [[-0.55, 0.85], [0.6, 0.95], [0.75, 0.3]]) k.put(g, k.star(0.1, 0.05, 0.02, '#FFE58A', { gloss: 1 }), [x!, y!, 0.1]);
  return g;
}

export function guitar(k: Kit): G {
  const g = k.group();
  const body = '#E8505B';
  k.put(g, k.cyl(0.55, 0.55, 0.3, body, { gloss: 0.8 }), [0, -0.45, 0], [Math.PI / 2, 0, 0]);
  k.put(g, k.cyl(0.42, 0.42, 0.3, body, { gloss: 0.8 }), [0, 0.15, 0], [Math.PI / 2, 0, 0]);
  k.put(g, k.cyl(0.17, 0.17, 0.02, '#3A3D52'), [0, -0.2, 0.16], [Math.PI / 2, 0, 0]);
  k.put(g, k.box(0.18, 1.1, 0.1, 0.04, '#C98B5A', { gloss: 0.4 }), [0, 0.95, 0.04]);
  k.put(g, k.box(0.3, 0.32, 0.1, 0.06, '#C98B5A', { gloss: 0.4 }), [0, 1.6, 0.04]);
  for (const s of [-1, 1]) for (const y of [1.5, 1.68]) k.put(g, k.sphere(0.04, '#FFD23F', { metal: 0.6 }), [s * 0.18, y, 0.06]);
  for (let i = 0; i < 4; i++) k.put(g, k.cyl(0.007, 0.007, 2.0, '#F4F7FA', { metal: 0.6 }), [-0.045 + i * 0.03, 0.45, 0.12]);
  k.put(g, k.box(0.32, 0.06, 0.06, 0.02, INK), [0, -0.62, 0.16]);
  return g;
}
