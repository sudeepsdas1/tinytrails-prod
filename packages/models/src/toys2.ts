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

/** A bubble bottle with a big wand and shimmering bubbles floating off it. */
export function bubbleWand(k: Kit): G {
  const g = k.group();
  const pm = { gloss: 0.8 };
  // the bottle with a label band, a star and a yellow cap ring
  k.put(g, k.cyl(0.3, 0.33, 0.85, '#FF6F91', pm), [-0.55, -0.5, 0.1]);
  k.put(g, k.cyl(0.315, 0.335, 0.32, WHITE, { gloss: 0.5 }), [-0.55, -0.52, 0.1]);
  k.put(g, k.star(0.11, 0.05, 0.02, '#8E6CEF', { gloss: 0.6 }), [-0.55, -0.52, 0.44]);
  k.put(g, k.torus(0.24, 0.06, '#FFCB2E', Math.PI * 2, pm), [-0.55, -0.06, 0.1], [Math.PI / 2, 0, 0]);
  // the wand rising out of it, with a big ring holding a soapy film
  k.put(g, k.tube([[-0.55, -0.3, 0.1], [-0.4, 0.05, 0.12], [-0.12, 0.3, 0.14]], 0.045, '#8E6CEF', pm));
  k.put(g, k.torus(0.32, 0.065, '#8E6CEF', Math.PI * 2, pm), [0.12, 0.58, 0.15], [0, -0.3, -0.5]);
  k.put(g, k.cyl(0.3, 0.3, 0.004, '#F3E6FF', { opacity: 0.4, gloss: 1 }), [0.12, 0.58, 0.15], [Math.PI / 2, 0, -0.5]);
  // big shimmering bubbles in soft rainbow tints, each with a shine
  const bubbles: [number, number, number, number, string][] = [
    [0.75, 0.85, 0.1, 0.34, '#9FD8FF'],
    [0.95, 0.22, 0.2, 0.22, '#FFB8DC'],
    [0.42, 1.18, -0.1, 0.18, '#FFE57A'],
    [1.2, 0.85, -0.2, 0.15, '#A8F0BC'],
    [0.5, 0.05, 0.4, 0.12, '#CDB8FF'],
  ];
  for (const [x, y, z, r, c] of bubbles) {
    k.put(g, k.sphere(r, c, { opacity: 0.55, gloss: 1, rough: 0.05 }), [x, y, z]);
    k.put(g, k.sphere(r * 0.2, WHITE, { gloss: 0 }), [x - r * 0.42, y + r * 0.42, z + r * 0.72], [0, 0, 0.6], [1, 0.6, 0.5]);
    k.put(g, k.sphere(r * 0.08, WHITE, { gloss: 0 }), [x + r * 0.45, y - r * 0.45, z + r * 0.72]);
  }
  return g;
}

/** A heart outline for puzzle pieces. */
function heart(k: Kit, size: number, depth: number, colour: string, hole = false): THREE_NS.Mesh {
  const T = k.T;
  const s = new T.Shape();
  const h = size;
  s.moveTo(0, -h * 0.55);
  s.bezierCurveTo(-h * 0.1, -h * 0.4, -h * 0.65, -h * 0.05, -h * 0.55, h * 0.25);
  s.bezierCurveTo(-h * 0.45, h * 0.6, -h * 0.05, h * 0.55, 0, h * 0.3);
  s.bezierCurveTo(h * 0.05, h * 0.55, h * 0.45, h * 0.6, h * 0.55, h * 0.25);
  s.bezierCurveTo(h * 0.65, -h * 0.05, h * 0.1, -h * 0.4, 0, -h * 0.55);
  const geo = new T.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: !hole,
    bevelThickness: depth * 0.3,
    bevelSize: size * 0.05,
    bevelSegments: k.seg.bevel,
    curveSegments: k.seg.curve,
  });
  geo.center();
  return k.mesh(geo, colour, { gloss: 0.8 });
}

/** A chunky wooden peg puzzle on a little stand: bright shapes with red knobs, one lifted out. */
export function puzzleBox(k: Kit): G {
  const g = k.group();
  const wood = '#F6CD8E';
  const slot = '#C98B4A';
  // the board leans back on a stand so the shapes face the viewer
  const b = k.put(g, k.group(), [0, -0.1, 0], [0.75, 0, 0]);
  k.put(b, k.box(2.0, 0.2, 1.5, 0.1, wood, { gloss: 0.4 }));
  k.put(b, k.box(2.04, 0.08, 1.54, 0.04, '#E8A55B', { gloss: 0.4 }), [0, -0.08, 0]);
  const knob = (p: THREE_NS.Object3D, h: number) => {
    k.put(p, k.cyl(0.045, 0.045, h, '#C9D1DB', { metal: 0.3 }), [0, h / 2, 0]);
    k.put(p, k.sphere(0.1, '#E8505B', { gloss: 0.9 }), [0, h + 0.04, 0]);
  };
  // slots (dark) and the pieces sitting in them
  // circle
  k.put(b, k.cyl(0.3, 0.3, 0.02, slot), [-0.55, 0.105, -0.3]);
  const circle = k.put(b, k.group(), [-0.55, 0.16, -0.3]);
  k.put(circle, k.cyl(0.28, 0.28, 0.16, '#5BC0EB', { gloss: 0.8 }));
  knob(circle, 0.18);
  // square
  k.put(b, k.box(0.54, 0.02, 0.54, 0.01, slot), [0.55, 0.105, -0.3]);
  const square = k.put(b, k.group(), [0.55, 0.16, -0.3]);
  k.put(square, k.box(0.5, 0.16, 0.5, 0.06, '#FFCB2E', { gloss: 0.8 }));
  knob(square, 0.18);
  // heart
  k.put(b, heart(k, 0.62, 0.02, slot, true), [-0.5, 0.105, 0.38], [-Math.PI / 2, 0, 0]);
  const hrt = k.put(b, k.group(), [-0.5, 0.17, 0.38]);
  k.put(hrt, heart(k, 0.58, 0.1, '#F2648E'), [0, 0, 0], [-Math.PI / 2, 0, 0]);
  knob(hrt, 0.16);
  // star: its slot is empty, the piece is lifted out and tilted
  k.put(b, k.star(0.32, 0.15, 0.01, slot), [0.55, 0.105, 0.38], [-Math.PI / 2, 0, 0]);
  const star = k.put(g, k.group(), [1.0, 0.85, 0.5], [0.3, 0.3, -0.35]);
  k.put(star, k.star(0.3, 0.14, 0.1, '#55B368', { gloss: 0.8 }), [0, 0, 0], [-Math.PI / 2 + 0.75, 0, 0]);
  const sk = k.put(star, k.group(), [0, 0.02, 0], [0.75, 0, 0]);
  knob(sk, 0.16);
  // the stand behind
  k.put(g, k.box(1.6, 0.6, 0.14, 0.05, '#E8A55B', { gloss: 0.4 }), [0, -0.55, -0.45], [-0.35, 0, 0]);
  return g;
}

/** A pastel tea party on a tray: a spotty teapot, two cups and saucers, and a cupcake. */
export function teaSet(k: Kit): G {
  const g = k.group();
  const pot = '#F7A1BF';
  const pm = { gloss: 0.85 };
  // the tray
  k.put(g, k.box(2.3, 0.1, 1.5, 0.05, '#8FE3C8', { gloss: 0.6 }), [0, -0.62, 0]);
  k.put(g, k.torus(1, 0.05, '#6CCFAF', Math.PI * 2, { gloss: 0.6 }), [0, -0.56, 0], [Math.PI / 2, 0, 0], [1.12, 0.72, 1]);
  // the teapot: round body, lid, knob, spout, handle and white spots
  const p = k.put(g, k.group(), [-0.45, 0.0, -0.15], [0, 0, 0], 1.15);
  k.put(p, k.sphere(0.52, pot, pm), [0, 0, 0], [1, 0.88, 1]);
  k.put(p, k.cyl(0.28, 0.34, 0.12, pot, pm), [0, 0.47, 0]);
  k.put(p, k.sphere(0.1, '#FFCB2E', pm), [0, 0.6, 0]);
  k.put(p, k.torus(0.3, 0.035, WHITE, Math.PI * 2, pm), [0, 0.42, 0], [Math.PI / 2, 0, 0]);
  k.put(p, k.tube([[0.4, -0.1, 0], [0.68, 0.05, 0], [0.8, 0.35, 0]], 0.075, pot, pm));
  k.put(p, k.torus(0.22, 0.06, pot, Math.PI * 1.3, pm), [-0.52, 0.03, 0], [0, 0, Math.PI * 0.35]);
  for (const [a, e] of [[0.2, 0.25], [0.75, -0.15], [-0.35, -0.25], [1.2, 0.3], [-0.9, 0.2], [0.1, -0.55]]) {
    const r = 0.505;
    const x = Math.sin(a!) * Math.cos(e!) * r;
    const y = Math.sin(e!) * r * 0.88;
    const z = Math.cos(a!) * Math.cos(e!) * r;
    k.put(p, k.sphere(0.065, WHITE, { gloss: 0.5 }), [x, y, z], [-e!, a!, 0], [1, 1, 0.35]);
  }
  // cups and saucers
  const cup = (x: number, z: number, c: string, turn: number) => {
    const u = k.put(g, k.group(), [x, -0.5, z], [0, turn, 0]);
    k.put(u, k.cyl(0.3, 0.26, 0.05, WHITE, pm), [0, 0, 0]);
    k.put(u, k.cyl(0.21, 0.14, 0.24, c, pm), [0, 0.15, 0]);
    k.put(u, k.cyl(0.18, 0.18, 0.01, '#C98B5A', { gloss: 1 }), [0, 0.26, 0]);
    k.put(u, k.torus(0.08, 0.03, c, Math.PI * 1.4, pm), [0.22, 0.16, 0], [0, 0, -Math.PI * 0.7]);
  };
  cup(0.45, 0.35, '#5BC0EB', -0.4);
  cup(0.85, -0.25, '#FFCB2E', 0.5);
  // a cupcake with pink icing and a cherry
  const c = k.put(g, k.group(), [-0.05, -0.38, 0.5]);
  k.put(c, k.cyl(0.2, 0.15, 0.22, '#FFE0A3', { gloss: 0.4 }));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    k.put(c, k.box(0.03, 0.22, 0.02, 0.01, '#F2648E', { gloss: 0.4 }), [Math.sin(a) * 0.178, 0, Math.cos(a) * 0.178], [0, a, 0]);
  }
  k.put(c, k.sphere(0.22, '#FFC2DA', { gloss: 0.6 }), [0, 0.15, 0], [0, 0, 0], [1, 0.7, 1]);
  k.put(c, k.sphere(0.14, '#FFC2DA', { gloss: 0.6 }), [0, 0.27, 0], [0, 0, 0], [1, 0.8, 1]);
  k.put(c, k.sphere(0.07, '#E8505B', { gloss: 1 }), [0, 0.39, 0]);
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
