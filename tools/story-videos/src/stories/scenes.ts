// The pictures of the three sample items, scene by scene (the words are in
// packages/content/stories/library.json; scene numbers match it). Each scene builds a three.js
// group with the Kit and says where the camera stands and what the sky looks like.
import { buildGift, type Three } from '../../../../packages/models/src/index';
import type { Kit } from '../../../../packages/models/src/kit';
import {
  LION, MAMA_BEAR, MOUSE, PIP, bush, cloud, critter, diamond, flower, ground, heart, net, pine, rock, starFriend, tree,
  type Look, type Pose,
} from './cast';

type G = ReturnType<Kit['group']>;
type O3 = Parameters<Kit['put']>[0];
type V3 = [number, number, number];

export type Light = 'day' | 'night' | 'indoor';
export interface Shot {
  build: (k: Kit) => G;
  camera: { position: V3; target: V3; fov: number };
  /** CSS background behind the 3D picture (top to bottom). */
  sky: [string, string];
  light: Light;
  /** small twinkling dots painted into the night sky */
  skyStars?: boolean;
  /** soft blob shadows: [x, z, width] on the ground (y = -1) */
  shadows?: [number, number, number][];
}

const NIGHT: [string, string] = ['#1D2A6B', '#5B4FA0'];
const DAY: [string, string] = ['#8FD3FF', '#E6F6FF'];
const ROOM: [string, string] = ['#FFE3B8', '#FFE3B8'];

/** Puts a sitting (or standing) friend with its feet on the ground at y = -1. */
function friend(k: Kit, parent: G, look: Look, pose: Pose, at: [number, number], scale: number, turnY = 0, lift = 0): G {
  const c = critter(k, look, pose);
  const foot = pose.lie ? 0.96 : pose.legs && pose.legs !== 'sit' ? 1.0 : 0.8;
  k.put(parent, c, [at[0], -1 + foot * scale + lift, at[1]], [0, turnY, 0], scale);
  return c;
}

function glow(k: Kit, colour: string, intensity = 0.9) {
  return (m: O3) =>
    m.traverse((o) => {
      if (!(o instanceof k.T.Mesh)) return;
      const mat = o.material;
      if (mat instanceof k.T.MeshStandardMaterial) {
        const lit = mat.clone();
        lit.emissive = new k.T.Color(colour);
        lit.emissiveIntensity = intensity;
        o.material = lit;
      }
    });
}

function sparkle(k: Kit, parent: G, at: V3, size: number, colour = '#FFFFFF') {
  const s = k.put(parent, k.star(size, size * 0.3, size * 0.15, colour, { gloss: 1 }), at, [0, 0, 0.3]);
  glow(k, colour, 0.8)(s);
  return s;
}

function moon(k: Kit, parent: G, at: V3, r: number) {
  const g = k.put(parent, k.group(), at);
  k.put(g, k.sphere(r, '#FFF3C4', { gloss: 0.2 }));
  for (const [x, y, s] of [[-0.3, 0.2, 0.18], [0.25, -0.25, 0.14], [0.3, 0.3, 0.1]] as const) k.put(g, k.sphere(r * s, '#F2DFA0', { gloss: 0.1 }), [x * r, y * r, r * 0.92], [0, 0, 0], [1, 1, 0.3]);
  glow(k, '#FFE9A0', 0.55)(g);
}

function firefly(k: Kit, parent: G, at: V3) {
  const m = k.put(parent, k.sphere(0.05, '#FFF48A', { gloss: 0 }), at);
  glow(k, '#FFF06A', 1.5)(m);
}

// ------------------------------------------------------------------ Twinkle, Twinkle, Little Star

function nightForest(k: Kit, g: G, opts: { clearLeft?: boolean } = {}) {
  g.add(ground(k, '#2E6B57'));
  k.put(g, k.sphere(12, '#285E50', { gloss: 0.05 }), [-9, -10.6, -14], [0, 0, 0], [1.4, 1, 1]);
  k.put(g, k.sphere(12, '#2A6353', { gloss: 0.05 }), [10, -10.8, -16], [0, 0, 0], [1.4, 1, 1]);
  const pines: [number, number, number][] = [
    [-2.6, -3, 1.5], [-1.6, -6, 1.7], [2.5, -3.5, 1.6], [3.4, -7, 2], [1.4, -9, 1.6], [-3.6, -8, 2.1], [0.2, -12, 1.8], [-0.9, -10, 1.5],
  ];
  for (const [x, z, s] of pines) k.put(g, pine(k, s, '#1F5E4A', '#2B7058'), [x, -1 + 0.85 * s, z]);
  k.put(g, bush(k, 0.8, '#2F7A5C', '#3A8A68'), [1.9, -0.7, 0.6]);
  if (!opts.clearLeft) k.put(g, bush(k, 0.7, '#2F7A5C', '#3A8A68'), [-1.9, -0.75, 0.4]);
  for (const [x, c] of [[1.2, '#FFB3D1'], [2.3, '#B9A6FF'], [0.8, '#FFE07A']] as const) k.put(g, flower(k, c, 0.7), [x, -1, 1.6]);
  for (const p of [[-1.2, 0.6, -1], [0.6, 1.1, -2], [1.6, 0.2, 0], [-0.3, 1.6, -3], [2.2, 1.4, -2.5]] as V3[]) firefly(k, g, p);
}

const twinkle: Shot[] = [
  {
    // 1. Night forest; the buddy looks up (the app adds the child's buddy, bottom left).
    build: (k) => {
      const g = k.group();
      nightForest(k, g, { clearLeft: true });
      const star = k.put(g, starFriend(k, '#FFD23F', 'smile'), [1.0, 3.2, -3], [0, -0.15, 0.15], 0.55);
      glow(k, '#FFC21A', 0.45)(star);
      moon(k, g, [-1.6, 3.7, -6], 0.45);
      return g;
    },
    camera: { position: [0, 0.6, 8], target: [0, 1.4, 0], fov: 38 },
    sky: NIGHT,
    light: 'night',
    skyStars: true,
  },
  {
    // 2. One star blinks and smiles.
    build: (k) => {
      const g = k.group();
      const star = k.put(g, starFriend(k, '#FFD23F', 'wink'), [0, 0.3, 0], [0, -0.2, 0.12], 1.45);
      glow(k, '#FFC21A', 0.35)(star);
      for (const [x, y, s] of [[-1.5, 1.9, 0.22], [1.6, 1.6, 0.18], [-1.7, -1.3, 0.16], [1.4, -1.6, 0.2], [0.2, 2.3, 0.12]] as const) sparkle(k, g, [x, y, 0.3], s, '#FFF6C8');
      return g;
    },
    camera: { position: [0, 0, 8], target: [0, 0.2, 0], fov: 34 },
    sky: NIGHT,
    light: 'night',
    skyStars: true,
  },
  {
    // 3. The camera rises above the treetops.
    build: (k) => {
      const g = k.group();
      for (const [x, z, s] of [[-2.2, 0, 1.6], [-0.6, -1.5, 1.8], [1.0, 0.3, 1.5], [2.4, -1, 1.9], [0.2, -3.5, 1.7], [-2.8, -3, 2]] as const)
        k.put(g, pine(k, s, '#1F5E4A', '#2B7058'), [x, -2.6 + s * 0.4, z]);
      const star = k.put(g, starFriend(k, '#FFD23F', 'smile'), [0.9, 2.6, -2], [0, -0.1, 0.1], 0.6);
      glow(k, '#FFC21A', 0.45)(star);
      moon(k, g, [-1.4, 3.1, -5], 0.5);
      k.put(g, cloud(k, 0.7, '#8E8BC8'), [-1.8, 1.4, -4]);
      k.put(g, cloud(k, 0.55, '#8E8BC8'), [2.3, 1.0, -5]);
      for (const p of [[-0.8, 0.4, 0], [1.6, 0.9, -1], [0.1, 1.2, -1.5]] as V3[]) firefly(k, g, p);
      return g;
    },
    camera: { position: [0, 1.0, 9], target: [0, 1.6, 0], fov: 38 },
    sky: ['#17235E', '#3F4A98'],
    light: 'night',
    skyStars: true,
  },
  {
    // 4. The star turns into a sparkling diamond shape.
    build: (k) => {
      const g = k.group();
      k.put(g, diamond(k, 1.25), [0, 0.3, 0], [0.25, 0.4, 0.08]);
      for (const [x, y, s] of [[-1.5, 1.7, 0.3], [1.5, 1.4, 0.24], [-1.3, -1.2, 0.2], [1.4, -1.4, 0.26], [0.1, 2.3, 0.16], [-0.2, -2.0, 0.14], [1.9, 0.2, 0.14], [-1.9, 0.3, 0.16]] as const)
        sparkle(k, g, [x, y, 0.4], s, '#E6F7FF');
      return g;
    },
    camera: { position: [0, 0, 8], target: [0, 0.2, 0], fov: 34 },
    sky: NIGHT,
    light: 'night',
    skyStars: true,
  },
  {
    // 5. Many stars twinkle together.
    build: (k) => {
      const g = k.group();
      const stars: [number, number, number, string, 'smile' | 'wink' | 'sleepy'][] = [
        [-1.3, 1.9, 0.55, '#FFD23F', 'smile'], [1.2, 2.2, 0.5, '#FFE36E', 'wink'], [0, 0.9, 0.7, '#FFC93C', 'smile'],
        [-1.6, -0.1, 0.42, '#FFE89A', 'smile'], [1.6, 0.3, 0.45, '#FFB84D', 'smile'], [-0.4, 2.8, 0.32, '#FFF0A8', 'smile'], [0.8, -0.6, 0.36, '#FFE36E', 'wink'],
      ];
      stars.forEach(([x, y, s, c, f], i) => {
        const m = k.put(g, starFriend(k, c, f), [x, y, -i * 0.2], [0, (i % 2 ? 0.2 : -0.2), (i % 3) * 0.12 - 0.12], s);
        glow(k, '#FFC21A', 0.4)(m);
      });
      k.put(g, k.sphere(12, '#285E50', { gloss: 0.05 }), [-5, -13.6, -6], [0, 0, 0], [1.4, 1, 1]);
      k.put(g, k.sphere(12, '#2A6353', { gloss: 0.05 }), [6, -13.9, -7], [0, 0, 0], [1.4, 1, 1]);
      return g;
    },
    camera: { position: [0, 0.6, 9], target: [0, 0.9, 0], fov: 38 },
    sky: NIGHT,
    light: 'night',
    skyStars: true,
  },
  {
    // 6. The buddy waves goodnight to the star (the app adds the buddy, bottom left).
    build: (k) => {
      const g = k.group();
      nightForest(k, g, { clearLeft: true });
      const star = k.put(g, starFriend(k, '#FFD23F', 'sleepy'), [0.9, 2.5, -1.5], [0, -0.25, 0.12], 0.62);
      glow(k, '#FFC21A', 0.45)(star);
      moon(k, g, [-1.5, 3.5, -6], 0.45);
      return g;
    },
    camera: { position: [0, 0.6, 8], target: [0, 1.4, 0], fov: 38 },
    sky: ['#16205A', '#46418F'],
    light: 'night',
    skyStars: true,
  },
];

// ------------------------------------------------------------------ The Lion and the Little Mouse

function meadow(k: Kit, g: G, opts: { tree?: [number, number]; flowers?: boolean } = {}) {
  g.add(ground(k, '#93D27C'));
  k.put(g, k.sphere(14, '#A9DD90', { gloss: 0.05 }), [-10, -12.4, -22], [0, 0, 0], [1.5, 1, 1]);
  k.put(g, k.sphere(14, '#9FD889', { gloss: 0.05 }), [12, -12.8, -24], [0, 0, 0], [1.5, 1, 1]);
  k.put(g, cloud(k, 1.0), [-3, 4.2, -14]);
  k.put(g, cloud(k, 0.8), [3.5, 4.8, -16]);
  if (opts.tree) k.put(g, tree(k, 1.4), [opts.tree[0], -1 + 1.3 * 1.4 * 0.7, opts.tree[1]]);
  k.put(g, bush(k, 0.9), [3.0, -0.6, -2.5]);
  k.put(g, bush(k, 0.8, '#4FAE5F', '#62BF70'), [-3.2, -0.6, -3]);
  k.put(g, rock(k, 0.8), [2.4, -0.85, 1.2]);
  if (opts.flowers ?? true)
    for (const [x, z, c] of [[-2.2, 1.5, '#FF8FB1'], [-1.7, 2.0, '#FFE07A'], [1.6, 2.1, '#B9A6FF'], [2.2, 1.8, '#FF8FB1'], [-2.6, 0.6, '#FFFFFF']] as const)
      k.put(g, flower(k, c, 0.8), [x, -1, z]);
}

const lionMouse: Shot[] = [
  {
    // 1. A sleepy lion snores softly.
    build: (k) => {
      const g = k.group();
      meadow(k, g, { tree: [-1.4, -2.6] });
      friend(k, g, LION, { lie: true, eyes: 'closed', mouth: 'small' }, [0.3, 0], 1.25, -0.35);
      return g;
    },
    camera: { position: [0, 1.2, 8.5], target: [0, 0.4, 0], fov: 36 },
    sky: DAY,
    light: 'day',
    shadows: [[0.3, 0, 3.2]],
  },
  {
    // 2. The lion is surprised; the mouse jumps.
    build: (k) => {
      const g = k.group();
      meadow(k, g, { tree: [-2.0, -3] });
      friend(k, g, LION, { eyes: 'wide', mouth: 'o', brows: 'up', arms: 'down' }, [-0.5, -0.3], 1.3, 0.25);
      friend(k, g, MOUSE, { eyes: 'wide', mouth: 'o', arms: 'up', legs: 'jump' }, [1.15, 0.9], 0.5, -0.4, 0.75);
      return g;
    },
    camera: { position: [0, 1.0, 8.5], target: [0, 0.6, 0], fov: 36 },
    sky: DAY,
    light: 'day',
    shadows: [[-0.5, -0.3, 2.4], [1.15, 0.9, 0.6]],
  },
  {
    // 3. The lion laughs kindly and lets her go.
    build: (k) => {
      const g = k.group();
      meadow(k, g, { tree: [-2.0, -3] });
      friend(k, g, LION, { eyes: 'happy', mouth: 'laugh', arms: 'wave', tilt: 0.12 }, [-0.6, -0.3], 1.3, 0.3);
      friend(k, g, MOUSE, { eyes: 'happy', mouth: 'grin', arms: 'wave', legs: 'stand', turn: 0.3 }, [1.35, 1.0], 0.5, -0.6);
      return g;
    },
    camera: { position: [0, 1.0, 8.5], target: [0, 0.6, 0], fov: 36 },
    sky: DAY,
    light: 'day',
    shadows: [[-0.6, -0.3, 2.4], [1.35, 1.0, 0.6]],
  },
  {
    // 4. The lion is tangled and looks worried (not hurt).
    build: (k) => {
      const g = k.group();
      meadow(k, g, { tree: [-1.2, -2.8] });
      friend(k, g, LION, { eyes: 'up', mouth: 'worried', brows: 'worried', arms: 'down', nod: -0.1 }, [0.2, -0.2], 1.25, 0.1);
      k.put(g, net(k, 1.75, 6), [0.2, -1.05, -0.2], [0.05, 0, -0.04]);
      return g;
    },
    camera: { position: [0, 1.0, 8.5], target: [0, 0.6, 0], fov: 36 },
    sky: DAY,
    light: 'day',
    shadows: [[0.2, -0.2, 3.0]],
  },
  {
    // 5. The little mouse heard him. She ran, ran, ran!
    build: (k) => {
      const g = k.group();
      meadow(k, g, { tree: [2.2, -9] });
      k.put(g, k.sphere(1.6, '#E9CE9B', { gloss: 0.05 }), [0, -1.0, 0.5], [0, 0, 0], [3.2, 0.02, 1]);
      const m = friend(k, g, MOUSE, { eyes: 'open', mouth: 'grin', arms: 'run', legs: 'run', brows: 'up', turn: -0.25 }, [-0.2, 0.8], 0.75, 0.65);
      m.rotation.x = 0.0;
      m.rotation.z = -0.18;
      for (const [x, y, s] of [[-1.4, -0.75, 0.35], [-1.9, -0.65, 0.28], [-2.3, -0.55, 0.2]] as const) k.put(g, cloud(k, s, '#F4EBDD'), [x, y, 0.8]);
      const far = k.group();
      friend(k, far, LION, { eyes: 'up', mouth: 'worried', brows: 'worried' }, [0, 0], 1.25);
      k.put(far, net(k, 1.75, 6), [0, -1.05, 0]);
      k.put(g, far, [2.6, 0, -8], [0, -0.3, 0], 0.9);
      return g;
    },
    camera: { position: [0, 1.0, 8.5], target: [0, 0.5, 0], fov: 36 },
    sky: DAY,
    light: 'day',
    shadows: [[-0.2, 0.8, 1.1]],
  },
  {
    // 6. The rope snaps.
    build: (k) => {
      const g = k.group();
      meadow(k, g, { tree: [-1.6, -3] });
      friend(k, g, LION, { eyes: 'wide', mouth: 'grin', brows: 'up', arms: 'down' }, [0.4, -0.4], 1.25, -0.15);
      k.put(g, net(k, 1.75, 1.8), [0.6, -1.25, -0.4], [0.35, 0, -0.5]);
      friend(k, g, MOUSE, { eyes: 'happy', mouth: 'o', arms: 'nibble', legs: 'stand', turn: 0.2 }, [-1.25, 1.0], 0.55, 0.6);
      for (const [x, y, s] of [[-0.6, 0.4, 0.2], [-0.2, 0.9, 0.16], [-1.0, 0.9, 0.14], [0.0, 0.2, 0.12]] as const) sparkle(k, g, [x, y, 1.2], s, '#FFE36E');
      return g;
    },
    camera: { position: [0, 1.0, 8.5], target: [0, 0.6, 0], fov: 36 },
    sky: DAY,
    light: 'day',
    shadows: [[0.4, -0.4, 2.4], [-1.25, 1.0, 0.7]],
  },
  {
    // 7. They hug.
    build: (k) => {
      const g = k.group();
      meadow(k, g, { tree: [-2.2, -3] });
      friend(k, g, LION, { eyes: 'happy', mouth: 'smile', arms: 'hug', tilt: -0.1 }, [0, -0.3], 1.35);
      friend(k, g, MOUSE, { eyes: 'happy', mouth: 'grin', arms: 'up', legs: 'stand' }, [0.05, 0.75], 0.5, 0, 0.1);
      for (const [x, y, s, c] of [[-1.3, 2.2, 0.45, '#FF6F91'], [1.3, 2.5, 0.38, '#FF8FB1'], [0.2, 3.0, 0.32, '#FF5C7A'], [1.8, 1.3, 0.28, '#FF8FB1']] as const)
        k.put(g, heart(k, s, c), [x, y, 0.5], [0, 0, (x > 0 ? -1 : 1) * 0.2]);
      return g;
    },
    camera: { position: [0, 1.2, 8.5], target: [0, 0.8, 0], fov: 36 },
    sky: DAY,
    light: 'day',
    shadows: [[0, -0.3, 2.6]],
  },
];

// ------------------------------------------------------------------ The Sugar Secret

function kitchen(k: Kit, g: G, opts: { table?: boolean } = {}) {
  const T = k.T;
  // back wall, a band of soft green at the bottom, and wooden floor planks
  k.put(g, k.box(14, 8, 0.2, 0.02, '#FFE3B8', { gloss: 0.05 }), [0, 3, -3.2]);
  k.put(g, k.box(14, 1.3, 0.3, 0.05, '#BDE3C6', { gloss: 0.1 }), [0, -0.35, -3.05]);
  k.put(g, k.box(14, 0.12, 0.36, 0.04, '#FFFFFF', { gloss: 0.2 }), [0, 0.32, -3.0]);
  const planks = ['#E0AE79', '#D9A46E', '#E6B784'];
  for (let i = 0; i < 9; i++) k.put(g, k.box(14, 0.1, 0.98, 0.03, planks[i % 3], { gloss: 0.15 }), [0, -1.05, -2.6 + i]);
  // a window with sky and clouds, and pink curtains
  const w = k.put(g, k.group(), [1.4, 2.4, -3.05]);
  k.put(w, k.box(2.3, 1.9, 0.18, 0.06, '#FFFFFF', { gloss: 0.3 }));
  const glass = new T.Mesh(new T.PlaneGeometry(2.0, 1.6), new T.MeshBasicMaterial({ color: '#AEE1FF' }));
  glass.position.z = 0.1;
  w.add(glass);
  k.put(w, cloud(k, 0.35), [-0.4, 0.3, 0.15]);
  k.put(w, cloud(k, 0.25), [0.5, -0.2, 0.15]);
  k.put(w, k.box(0.08, 1.7, 0.1, 0.03, '#FFFFFF'), [0, 0, 0.14]);
  k.put(w, k.box(2.1, 0.08, 0.1, 0.03, '#FFFFFF'), [0, 0, 0.14]);
  for (const s of [-1, 1]) k.put(w, k.capsule(0.28, 1.6, '#FF9EBB', { gloss: 0.15 }), [s * 1.3, -0.1, 0.25], [0, 0, 0], [1, 1, 0.5]);
  k.put(w, k.cyl(0.05, 0.05, 3.2, '#C98A55'), [0, 1.05, 0.3], [0, 0, Math.PI / 2]);
  // a shelf with honey pots
  const shelf = k.put(g, k.group(), [-2.3, 2.6, -2.9]);
  k.put(shelf, k.box(2.0, 0.12, 0.5, 0.03, '#C98A55', { gloss: 0.2 }));
  for (const [x, c] of [[-0.6, '#FFC23D'], [0, '#FFB01F'], [0.6, '#FFC23D']] as const) {
    k.put(shelf, k.sphere(0.25, c, { gloss: 0.7 }), [x, 0.3, 0], [0, 0, 0], [1, 0.95, 1]);
    k.put(shelf, k.cyl(0.16, 0.18, 0.1, '#E8505B', { gloss: 0.4 }), [x, 0.55, 0]);
  }
  if (opts.table ?? true) {
    const t = k.put(g, k.group(), [-2.0, 0, -1.6]);
    k.put(t, k.box(2.2, 0.16, 1.3, 0.06, '#C98A55', { gloss: 0.25 }), [0, -0.05, 0]);
    for (const [x, z] of [[-0.95, -0.5], [0.95, -0.5], [-0.95, 0.5], [0.95, 0.5]] as const) k.put(t, k.cyl(0.07, 0.07, 0.9, '#B27748'), [x, -0.55, z]);
    // the sugar jar, tipped over, sugar spilling out
    const jar = k.put(t, k.group(), [0.25, 0.3, 0.1], [0, 0.4, Math.PI / 2]);
    k.put(jar, k.cyl(0.26, 0.26, 0.6, '#DFF3FF', { opacity: 0.45, gloss: 1 }));
    k.put(jar, k.cyl(0.22, 0.22, 0.4, '#FFFFFF', { gloss: 0.3 }), [0, -0.08, 0], [0, 0, 0], [1, 1, 1]);
    k.put(t, k.cyl(0.28, 0.28, 0.08, '#FF6F91', { gloss: 0.5 }), [-0.6, 0.07, 0.3]);
    k.put(t, k.sphere(0.35, '#FFFFFF', { gloss: 0.3 }), [0.75, 0.04, 0.25], [0, 0, 0], [1.3, 0.25, 0.9]);
    for (let i = 0; i < 8; i++) k.put(t, k.box(0.06, 0.06, 0.06, 0.01, '#FFFFFF', { gloss: 0.6 }), [0.6 + (i % 4) * 0.12, 0.08, 0.1 + Math.floor(i / 4) * 0.25], [i, i * 2, 0]);
  }
}

const SUGAR_FLOOR: [number, number][] = [[0.8, 0.6], [1.0, 0.75], [0.9, 0.9], [1.2, 0.5], [0.6, 0.8]];
function floorSugar(k: Kit, g: G) {
  for (const [x, z] of SUGAR_FLOOR) k.put(g, k.box(0.07, 0.07, 0.07, 0.01, '#FFFFFF', { gloss: 0.6 }), [x, -0.97, z], [x, z, 0]);
}

const PIP_SUGAR: Look = { ...PIP, sugar: true };

const sugarSecret: Shot[] = [
  {
    // 1. Pip (the buddy) with sugar on its nose.
    build: (k) => {
      const g = k.group();
      kitchen(k, g);
      friend(k, g, PIP_SUGAR, { eyes: 'open', mouth: 'grin', arms: 'down', tilt: 0.1 }, [0.5, 0.6], 1.15, -0.15);
      floorSugar(k, g);
      // the sugar jar on its side beside Pip, sugar spilling out
      const jar = k.put(g, k.group(), [-0.95, -0.72, 0.9], [0, -0.5, Math.PI / 2]);
      k.put(jar, k.cyl(0.26, 0.26, 0.6, '#DFF3FF', { opacity: 0.45, gloss: 1 }));
      k.put(jar, k.cyl(0.22, 0.22, 0.4, '#FFFFFF', { gloss: 0.3 }), [0, -0.08, 0]);
      k.put(g, k.sphere(0.4, '#FFFFFF', { gloss: 0.3 }), [-0.45, -1.0, 1.25], [0, 0, 0], [1.3, 0.22, 0.9]);
      for (let i = 0; i < 6; i++) k.put(g, k.box(0.07, 0.07, 0.07, 0.01, '#FFFFFF', { gloss: 0.6 }), [-0.6 + (i % 3) * 0.22, -0.95, 1.45 + Math.floor(i / 3) * 0.2], [i, i * 2, 0]);
      return g;
    },
    camera: { position: [0, 0.9, 6.8], target: [0, 0.4, 0], fov: 38 },
    sky: ROOM,
    light: 'indoor',
    shadows: [[0.4, 0.6, 1.9]],
  },
  {
    // 2. Mama Bear points and asks.
    build: (k) => {
      const g = k.group();
      kitchen(k, g);
      friend(k, g, MAMA_BEAR, { eyes: 'open', mouth: 'o', brows: 'up', arms: 'point', legs: 'stand', turn: -0.35 }, [-0.9, -0.2], 1.25, 0.45);
      friend(k, g, PIP_SUGAR, { eyes: 'up', mouth: 'small', arms: 'down', turn: 0.3, tilt: -0.1 }, [1.1, 0.7], 0.85, -0.35);
      floorSugar(k, g);
      return g;
    },
    camera: { position: [0, 1.0, 8], target: [0, 0.7, 0], fov: 38 },
    sky: ROOM,
    light: 'indoor',
    shadows: [[-0.9, -0.2, 2.2], [1.1, 0.7, 1.4]],
  },
  {
    // 3. Pip looks down shyly, then says sorry.
    build: (k) => {
      const g = k.group();
      kitchen(k, g);
      friend(k, g, MAMA_BEAR, { eyes: 'open', mouth: 'smile', arms: 'down', legs: 'stand', tilt: 0.15, turn: -0.3 }, [-0.9, -0.2], 1.25, 0.4);
      friend(k, g, PIP_SUGAR, { eyes: 'down', mouth: 'small', arms: 'together', shy: true, nod: 0.15, turn: 0.2 }, [1.0, 0.7], 0.9, -0.3);
      return g;
    },
    camera: { position: [0, 1.0, 8], target: [0, 0.7, 0], fov: 38 },
    sky: ROOM,
    light: 'indoor',
    shadows: [[-0.9, -0.2, 2.2], [1.0, 0.7, 1.4]],
  },
  {
    // 4. They hug.
    build: (k) => {
      const g = k.group();
      kitchen(k, g);
      friend(k, g, MAMA_BEAR, { eyes: 'happy', mouth: 'smile', arms: 'hug', tilt: 0.12 }, [0, -0.2], 1.4);
      friend(k, g, PIP, { eyes: 'happy', mouth: 'grin', arms: 'up', legs: 'stand' }, [0.05, 0.85], 0.62, 0, 0.05);
      return g;
    },
    camera: { position: [0, 1.0, 7.6], target: [0, 0.7, 0], fov: 38 },
    sky: ROOM,
    light: 'indoor',
    shadows: [[0, -0.2, 2.6]],
  },
  {
    // 5. Hearts float up.
    build: (k) => {
      const g = k.group();
      kitchen(k, g, { table: false });
      friend(k, g, MAMA_BEAR, { eyes: 'happy', mouth: 'laugh', arms: 'up', legs: 'stand' }, [-0.9, -0.3], 1.2, 0.3);
      friend(k, g, PIP, { eyes: 'happy', mouth: 'laugh', arms: 'up', legs: 'stand' }, [1.0, 0.5], 0.85, -0.3);
      const hearts: [number, number, number, string][] = [
        [-1.6, 2.4, 0.42, '#FF6F91'], [0.2, 3.0, 0.5, '#FF5C7A'], [1.6, 2.6, 0.36, '#FF8FB1'], [-0.4, 1.9, 0.3, '#FF8FB1'], [0.9, 1.8, 0.28, '#FF6F91'], [-1.0, 3.4, 0.3, '#FF9EBB'], [1.2, 3.6, 0.26, '#FF5C7A'],
      ];
      hearts.forEach(([x, y, s, c], i) => k.put(g, heart(k, s, c), [x, y, 0.6], [0, (i % 2 ? 1 : -1) * 0.3, (i % 3 - 1) * 0.25]));
      return g;
    },
    camera: { position: [0, 1.2, 8], target: [0, 1.0, 0], fov: 40 },
    sky: ROOM,
    light: 'indoor',
    shadows: [[-0.9, -0.3, 2.1], [1.0, 0.5, 1.4]],
  },
];

// ------------------------------------------------------------------ covers and answer pictures

const covers: Record<string, Shot> = {
  'rhyme-twinkle': {
    build: (k) => {
      const g = k.group();
      const star = k.put(g, starFriend(k, '#FFD23F', 'smile'), [0.2, 0.25, 0], [0, -0.2, 0.12], 1.15);
      glow(k, '#FFC21A', 0.4)(star);
      moon(k, g, [-1.3, 1.4, -2], 0.4);
      for (const [x, y, s] of [[1.4, 1.4, 0.18], [-1.4, -1.0, 0.16], [1.3, -1.2, 0.14]] as const) sparkle(k, g, [x, y, 0.4], s, '#FFF6C8');
      k.put(g, cloud(k, 0.6, '#8E8BC8'), [-0.6, -1.4, -0.5]);
      return g;
    },
    camera: { position: [0, 0, 8], target: [0, 0.1, 0], fov: 32 },
    sky: NIGHT,
    light: 'night',
    skyStars: true,
  },
  'story-lion-mouse': {
    build: (k) => {
      const g = k.group();
      meadow(k, g, { flowers: true });
      friend(k, g, LION, { eyes: 'happy', mouth: 'grin', arms: 'down', tilt: 0.1 }, [-0.45, -0.2], 1.15, 0.25);
      friend(k, g, MOUSE, { eyes: 'open', mouth: 'grin', arms: 'wave', legs: 'stand' }, [1.0, 0.8], 0.5, -0.4);
      return g;
    },
    camera: { position: [0, 0.8, 6.6], target: [0, 0.4, 0], fov: 34 },
    sky: DAY,
    light: 'day',
    shadows: [[-0.45, -0.2, 2.2], [1.0, 0.8, 0.6]],
  },
  'rhyme-sugar-secret': {
    build: (k) => {
      const g = k.group();
      kitchen(k, g, { table: false });
      friend(k, g, MAMA_BEAR, { eyes: 'happy', mouth: 'smile', arms: 'down', legs: 'stand', tilt: 0.12 }, [-0.7, -0.3], 1.15, 0.3);
      friend(k, g, PIP_SUGAR, { eyes: 'open', mouth: 'grin', arms: 'down', tilt: -0.1 }, [0.9, 0.5], 0.85, -0.3);
      return g;
    },
    camera: { position: [0, 0.9, 6.3], target: [0, 0.55, 0], fov: 36 },
    sky: ROOM,
    light: 'indoor',
    shadows: [[-0.7, -0.3, 2.0], [0.9, 0.5, 1.3]],
  },
};

const CLEAR: [string, string] = ['rgba(0,0,0,0)', 'rgba(0,0,0,0)'];
const object = (build: (k: Kit) => G, light: Light = 'day', lift = 0.2): Shot => ({
  build,
  camera: { position: [0, 0.6, 8], target: [0, lift, 0], fov: 30 },
  sky: CLEAR,
  light,
  shadows: [[0, 0, 2.2]],
});

/** The answer pictures of each end question, by choice text. Transparent, for the app's tiles. */
const choices: Record<string, Record<string, Shot>> = {
  'rhyme-twinkle': {
    sky: object((k) => {
      const g = k.group();
      k.put(g, k.cyl(1.55, 1.55, 0.12, '#3446A8', { gloss: 0.3 }), [0, 0.35, -1.2], [Math.PI / 2, 0, 0]);
      for (const [x, y] of [[-0.9, 1.3], [0.2, 1.75], [1.1, 0.0], [-1.2, 0.2], [0.9, 1.5]] as const) sparkle(k, g, [x, y, -1.0], 0.09, '#FFF6C8');
      k.put(g, cloud(k, 0.85, '#FFFFFF'), [0, -0.45, 0]);
      const star = k.put(g, starFriend(k, '#FFD23F', 'smile'), [0.5, 1.1, 0.4], [0, -0.2, 0.15], 0.7);
      glow(k, '#FFC21A', 0.3)(star);
      moon(k, g, [-0.9, 1.0, -0.3], 0.38);
      return g;
    }),
    tree: object((k) => {
      const g = k.group();
      k.put(g, tree(k, 0.95), [0, -1.1, 0]);
      return g;
    }, 'day', 0.9),
  },
  'story-lion-mouse': {
    mouse: object((k) => {
      const g = k.group();
      friend(k, g, MOUSE, { eyes: 'open', mouth: 'grin', arms: 'wave', legs: 'stand' }, [0, 0], 1.0, -0.2);
      return g;
    }, 'day', 0.4),
    elephant: object((k) => {
      const g = k.group();
      const e = buildGift(k.T as unknown as Three, 'elephant', 'render') as unknown as G;
      k.put(g, e, [0, 0.35, 0], [0.08, -0.35, 0], 1.4);
      return g;
    }, 'day', 0),
  },
  'rhyme-sugar-secret': {
    'told the truth': object((k) => {
      const g = k.group();
      friend(k, g, PIP, { eyes: 'happy', mouth: 'smile', arms: 'together', shy: true }, [0, 0], 1.1);
      k.put(g, heart(k, 0.55, '#FF6F91'), [1.05, 1.1, 0.3], [0, -0.3, -0.2]);
      return g;
    }, 'day', 0.4),
    hid: object((k) => {
      const g = k.group();
      friend(k, g, PIP, { eyes: 'open', mouth: 'small', arms: 'down', turn: 0.5, tilt: 0.25 }, [0.35, -0.6], 1.05, 0.2);
      k.put(g, bush(k, 1.35), [-0.1, -0.35, 0.6]);
      return g;
    }, 'day', 0.4),
  },
};

export const STORIES: Record<string, Shot[]> = {
  'rhyme-twinkle': twinkle,
  'story-lion-mouse': lionMouse,
  'rhyme-sugar-secret': sugarSecret,
};

export function shotFor(story: string, part: string): Shot {
  if (part === 'cover') {
    const c = covers[story];
    if (!c) throw new Error(`no cover for ${story}`);
    return c;
  }
  if (part.startsWith('choice:')) {
    const c = choices[story]?.[part.slice(7)];
    if (!c) throw new Error(`no picture for ${story} ${part}`);
    return c;
  }
  const s = STORIES[story]?.[Number(part) - 1];
  if (!s) throw new Error(`no scene ${part} in ${story}`);
  return s;
}

export const CHOICES = Object.fromEntries(Object.entries(choices).map(([id, c]) => [id, Object.keys(c)]));
