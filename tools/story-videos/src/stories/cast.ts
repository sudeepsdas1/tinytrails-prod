// The characters and props of the story scenes, built from the same soft primitives as the gifts
// (packages/models/src/kit.ts). Every character faces +z (towards the camera), x is across.
// Style: chunky, round, toy-like, warm colours, friendly faces. Nobody is ever hurt or scary.
import type { Kit } from '../../../../packages/models/src/kit';

// Types come from the Kit (the models package's copy of three.js), not this tool's copy.
type G = ReturnType<Kit['group']>;
type Mesh = ReturnType<Kit['sphere']>;
type V3 = [number, number, number];
export const INK = '#2B2D42';
const MOUTH = '#8A3B4A';
const TONGUE = '#FF8FA3';
const BLUSH = '#FF9EB5';

export interface Look {
  fur: string;
  belly: string;
  muzzle: string;
  ears: 'round' | 'small' | 'mouse';
  innerEar?: string;
  mane?: string;
  nose?: string;
  cheeks?: string;
  tail?: 'mouse' | 'lion' | 'stub';
  whiskers?: boolean;
  /** an apron over the tummy: cloth and dots */
  apron?: [string, string];
  /** sugar on the nose, head and toes */
  sugar?: boolean;
}

export interface Pose {
  eyes?: 'open' | 'closed' | 'happy' | 'wide' | 'down' | 'wink' | 'up';
  mouth?: 'smile' | 'laugh' | 'o' | 'worried' | 'small' | 'grin';
  arms?: 'down' | 'up' | 'hug' | 'point' | 'wave' | 'together' | 'run' | 'nibble' | 'touch';
  brows?: 'worried' | 'up';
  legs?: 'sit' | 'stand' | 'run' | 'jump';
  /** head tilt (radians, + leans to its left) */
  tilt?: number;
  /** head turn (radians, + looks to its left, our right) */
  turn?: number;
  /** head nod (radians, + looks down) */
  nod?: number;
  /** lying down on its tummy, head on its paws (sleeping lion) */
  lie?: boolean;
  /** extra blush */
  shy?: boolean;
}

export const LION: Look = { fur: '#F2B544', belly: '#FBE3A9', muzzle: '#FBE3A9', ears: 'small', innerEar: '#FBE3A9', mane: '#D9822B', cheeks: BLUSH, tail: 'lion' };
export const MOUSE: Look = { fur: '#C9C2D6', belly: '#F4EEF8', muzzle: '#F4EEF8', ears: 'mouse', innerEar: '#FFB3C7', nose: '#FF7FA3', cheeks: BLUSH, tail: 'mouse', whiskers: true };
export const MAMA_BEAR: Look = { fur: '#A86E45', belly: '#E8C9A4', muzzle: '#E8C9A4', ears: 'round', innerEar: '#E8C9A4', cheeks: BLUSH, tail: 'stub', apron: ['#FF9EBB', '#FFFFFF'] };
export const PIP: Look = { fur: '#E0A262', belly: '#F8E0BC', muzzle: '#F8E0BC', ears: 'round', innerEar: '#F8E0BC', cheeks: BLUSH, tail: 'stub' };
export const ELEPHANT_LOOK = { fur: '#9DB4CC', belly: '#C9D8E6', innerEar: '#F2C6D2' };

/** An arc of tube (a smile, a closed eye): `up` makes ∩, otherwise ∪. */
function arc(k: Kit, r: number, tube: number, up: boolean, colour = INK): G {
  // wrapped in a group: Kit.put sets the rotation of what it places
  const g = k.group();
  k.put(g, k.torus(r, tube, colour, Math.PI), [0, 0, 0], [0, 0, up ? 0 : Math.PI]);
  return g;
}

function face(k: Kit, head: G, l: Look, p: Pose, mouse: boolean) {
  const eyeY = mouse ? 0.06 : 0.07;
  const gap = mouse ? 0.3 : 0.34;
  const z = 0.45;
  const eyes = p.eyes ?? 'open';
  for (const s of [-1, 1]) {
    const x = (s * gap) / 2;
    const kind = eyes === 'wink' ? (s === 1 ? 'happy' : 'open') : eyes;
    if (kind === 'open' || kind === 'wide' || kind === 'up') {
      const size = kind === 'wide' ? 0.085 : 0.065;
      const y = eyeY + (kind === 'up' ? 0.03 : 0);
      if (kind === 'wide') k.put(head, k.sphere(size * 1.45, '#FFFFFF', { gloss: 0.3 }), [x, y, z - 0.03], [0, 0, 0], [1, 1.15, 0.5]);
      const e = k.put(head, k.sphere(size, INK, { gloss: 0.9 }), [x, y + (kind === 'up' ? 0.015 : 0), z], [0, 0, 0], [1, 1.15, 0.7]);
      k.put(e, k.sphere(size * 0.34, '#FFFFFF', { gloss: 0 }), [size * 0.3, size * 0.38, size * 0.7]);
    } else if (kind === 'down') {
      // eyes looking down: lower, half covered by a lid
      const e = k.put(head, k.sphere(0.06, INK, { gloss: 0.9 }), [x, eyeY - 0.04, z], [0, 0, 0], [1, 0.9, 0.7]);
      k.put(e, k.sphere(0.02, '#FFFFFF', { gloss: 0 }), [0.02, -0.01, 0.045]);
      k.put(head, k.sphereSlice(0.075, l.fur, 0, Math.PI * 2, 0, Math.PI / 2), [x, eyeY - 0.035, z - 0.005], [0.2, 0, 0], [1, 1, 0.75]);
    } else {
      // closed (sleeping ‿) or happy (^)
      k.put(head, arc(k, 0.05, 0.014, kind === 'happy'), [x, eyeY + (kind === 'happy' ? -0.02 : 0.02), z + 0.02]);
    }
  }
  if (p.brows) {
    for (const s of [-1, 1]) {
      // worried: inner ends up; up (surprised, asking): raised high, nearly level
      const inner = p.brows === 'worried' ? 0.35 : 0.1;
      const y = eyeY + (p.brows === 'worried' ? 0.13 : 0.17);
      k.put(head, k.capsule(0.014, 0.07, INK), [(s * gap) / 2, y, z - 0.03], [0, 0, Math.PI / 2 - s * inner]);
    }
  }
  if (l.cheeks)
    for (const s of [-1, 1])
      k.put(head, k.sphere(p.shy ? 0.095 : 0.075, p.shy ? '#FF7F9E' : l.cheeks, { gloss: 0.1 }), [s * 0.27, -0.08, 0.4], [0, s * 0.5, 0], [1.2, 0.8, 0.4]);
  // muzzle, nose, mouth
  k.put(head, k.sphere(mouse ? 0.16 : 0.2, l.muzzle, { gloss: 0.1 }), [0, -0.12, mouse ? 0.42 : 0.38], [0, 0, 0], mouse ? [1.1, 0.8, 0.8] : [1.2, 0.85, 0.7]);
  const noseZ = mouse ? 0.57 : 0.52;
  k.put(head, k.sphere(mouse ? 0.06 : 0.07, l.nose ?? INK, { gloss: 0.9 }), [0, -0.05, noseZ], [0, 0, 0], [1.3, 0.9, 0.8]);
  const mz = noseZ - 0.01;
  switch (p.mouth ?? 'smile') {
    case 'smile':
      k.put(head, arc(k, 0.07, 0.016, false), [0, -0.16, mz]);
      break;
    case 'small':
      k.put(head, arc(k, 0.045, 0.014, false), [0, -0.16, mz]);
      break;
    case 'grin':
      k.put(head, arc(k, 0.1, 0.018, false), [0, -0.15, mz - 0.01]);
      break;
    case 'worried':
      k.put(head, arc(k, 0.05, 0.015, true), [0, -0.21, mz - 0.01]);
      break;
    case 'o':
      k.put(head, k.sphere(0.05, MOUTH, { gloss: 0.4 }), [0, -0.2, mz - 0.02], [0, 0, 0], [0.9, 1.15, 0.5]);
      break;
    case 'laugh': {
      // an open, happy mouth with a little tongue
      k.put(head, k.sphereSlice(0.1, MOUTH, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2, { gloss: 0.4 }), [0, -0.14, mz - 0.04], [0, 0, 0], [1.1, 1, 0.6]);
      k.put(head, k.sphere(0.055, TONGUE, { gloss: 0.4 }), [0, -0.21, mz - 0.01], [0, 0, 0], [1.2, 0.6, 0.6]);
      break;
    }
  }
  if (l.whiskers)
    for (const s of [-1, 1])
      for (const a of [-0.12, 0.1]) k.put(head, k.cyl(0.006, 0.006, 0.3, '#8E86A0'), [s * 0.2, -0.1 + a * 0.4, 0.5], [0, 0, Math.PI / 2 + s * a]);
  if (l.sugar) {
    const grains: V3[] = [[0, 0.0, 0.6], [0.05, -0.04, 0.58], [-0.05, -0.02, 0.58], [0.02, 0.03, 0.58], [-0.03, -0.07, 0.57], [0.07, 0.01, 0.56]];
    grains.forEach((g, i) => k.put(head, k.box(0.045, 0.045, 0.045, 0.008, '#FFFFFF', { gloss: 0.7 }), g, [i * 0.7, i * 0.4, i * 0.3]));
    const top: V3[] = [[0.1, 0.46, 0.18], [-0.14, 0.44, 0.2], [0.02, 0.5, 0.05], [0.2, 0.36, 0.3], [-0.24, 0.3, 0.32]];
    top.forEach((g, i) => k.put(head, k.box(0.05, 0.05, 0.05, 0.01, '#FFFFFF', { gloss: 0.7 }), g, [i, i * 0.5, i * 0.2]));
  }
}

function ears(k: Kit, head: G, l: Look) {
  for (const s of [-1, 1]) {
    if (l.ears === 'mouse') {
      k.put(head, k.sphere(0.3, l.fur, { gloss: 0.15 }), [s * 0.4, 0.42, -0.05], [0, 0, 0], [1, 1, 0.35]);
      if (l.innerEar) k.put(head, k.sphere(0.21, l.innerEar, { gloss: 0.1 }), [s * 0.41, 0.42, 0.02], [0, 0, 0], [1, 1, 0.25]);
    } else {
      const r = l.ears === 'small' ? 0.13 : 0.17;
      k.put(head, k.sphere(r, l.fur, { gloss: 0.15 }), [s * 0.34, 0.38, 0], [0, 0, 0], [1, 1, 0.6]);
      if (l.innerEar) k.put(head, k.sphere(r * 0.6, l.innerEar, { gloss: 0.1 }), [s * 0.34, 0.37, 0.07], [0, 0, 0], [1, 1, 0.4]);
    }
  }
}

function head(k: Kit, l: Look, p: Pose): G {
  const h = k.group();
  const mouse = l.ears === 'mouse';
  k.put(h, k.sphere(0.5, l.fur, { gloss: 0.15 }), [0, 0, 0], [0, 0, 0], mouse ? [1, 0.92, 0.95] : [1.05, 0.95, 0.95]);
  if (l.mane) {
    const n = 16;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      k.put(h, k.sphere(0.22, l.mane, { gloss: 0.1 }), [Math.cos(a) * 0.52, Math.sin(a) * 0.5, -0.1]);
    }
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.2;
      k.put(h, k.sphere(0.15, '#E89A3C', { gloss: 0.1 }), [Math.cos(a) * 0.66, Math.sin(a) * 0.63, -0.22]);
    }
  }
  ears(k, h, l);
  face(k, h, l, p, mouse);
  h.rotation.set(p.nod ?? 0, p.turn ?? 0, p.tilt ?? 0);
  return h;
}

/** An arm hanging from the shoulder, rotated as a whole (x: forward/back, z: out/up). */
function arm(k: Kit, g: G, l: Look, side: number, rot: V3, len = 0.32) {
  const a = k.put(g, k.group(), [side * 0.45, 0.3, 0.1], rot);
  k.put(a, k.capsule(0.14, len, l.fur, { gloss: 0.15 }), [0, -len / 2 - 0.06, 0]);
  k.put(a, k.sphere(0.15, l.fur, { gloss: 0.15 }), [0, -len - 0.12, 0]);
  return a;
}

function arms(k: Kit, g: G, l: Look, kind: Pose['arms']) {
  for (const s of [-1, 1]) {
    let r: V3;
    switch (kind) {
      case 'up':
        r = [0, 0, s * 2.6];
        break;
      case 'wave':
        r = s === 1 ? [0, 0, 2.5] : [0.2, 0, -0.55];
        break;
      case 'hug':
        r = [-1.35, 0, s * -0.45];
        break;
      case 'point':
        r = s === 1 ? [-1.5, 0, 0.25] : [0.2, 0, -0.55];
        break;
      case 'together':
        r = [-0.75, 0, s * -0.55];
        break;
      case 'nibble':
        r = [-1.9, 0, s * -0.55];
        break;
      case 'touch':
        r = s === 1 ? [-2.3, 0, -0.35] : [0.2, 0, -0.55];
        break;
      case 'run':
        r = [s * 0.9, 0, s * 0.35];
        break;
      default:
        r = [0.2, 0, s * 0.55];
    }
    arm(k, g, l, s, r);
  }
}

function legs(k: Kit, g: G, l: Look, kind: Pose['legs']) {
  for (const s of [-1, 1]) {
    if (kind === 'stand' || kind === 'run' || kind === 'jump') {
      const swing = kind === 'run' ? s * 0.7 : kind === 'jump' ? -0.5 : 0;
      const leg = k.put(g, k.group(), [s * 0.28, -0.45, 0.05], [swing, 0, 0]);
      k.put(leg, k.capsule(0.17, 0.22, l.fur, { gloss: 0.15 }), [0, -0.2, 0]);
      k.put(leg, k.sphere(0.2, l.fur, { gloss: 0.15 }), [0, -0.42, 0.1], [0, 0, 0], [1, 0.7, 1.3]);
      k.put(leg, k.sphere(0.12, l.belly, { gloss: 0.1 }), [0, -0.44, 0.32], [0, 0, 0], [1, 0.9, 0.4]);
    } else {
      k.put(g, k.sphere(0.27, l.fur, { gloss: 0.15 }), [s * 0.36, -0.56, 0.18], [0, 0, 0], [1, 0.85, 1.15]);
      k.put(g, k.sphere(0.15, l.belly, { gloss: 0.1 }), [s * 0.36, -0.6, 0.45], [0, 0, 0], [1, 1, 0.4]);
    }
  }
}

function tail(k: Kit, g: G, l: Look) {
  if (l.tail === 'mouse') k.put(g, k.tube([[0, -0.35, -0.5], [0.3, -0.6, -0.8], [0.7, -0.45, -0.9], [0.9, -0.1, -0.75]], 0.04, '#E8A6BC'));
  else if (l.tail === 'lion') {
    k.put(g, k.tube([[0, -0.4, -0.5], [0.4, -0.7, -0.75], [0.8, -0.55, -0.7], [0.95, -0.2, -0.5]], 0.06, l.fur));
    k.put(g, k.sphere(0.14, l.mane ?? l.fur, { gloss: 0.1 }), [0.97, -0.12, -0.48]);
  } else if (l.tail === 'stub') k.put(g, k.sphere(0.13, l.fur, { gloss: 0.15 }), [0, -0.35, -0.55]);
}

/** A standing or sitting animal friend. Stands on y = -1 when sitting, about -1.05 standing. */
export function critter(k: Kit, l: Look, p: Pose = {}): G {
  if (p.lie) return lyingCritter(k, l, p);
  const g = k.group();
  k.put(g, k.sphere(0.62, l.fur, { gloss: 0.15 }), [0, 0, 0], [0, 0, 0], [1, 1.08, 0.9]);
  k.put(g, k.sphere(0.42, l.belly, { gloss: 0.1 }), [0, -0.05, 0.26], [0, 0, 0], [1, 1.1, 0.55]);
  if (l.apron) {
    const [cloth, dot] = l.apron;
    k.put(g, k.sphere(0.46, cloth, { gloss: 0.2 }), [0, -0.12, 0.3], [0, 0, 0], [1, 1.05, 0.55]);
    const dots: [number, number][] = [[-0.2, 0.05], [0.15, 0.12], [0, -0.15], [-0.15, -0.32], [0.22, -0.25], [0.02, 0.22]];
    for (const [x, y] of dots) k.put(g, k.sphere(0.04, dot, { gloss: 0.3 }), [x, y - 0.1, 0.56 - Math.abs(x) * 0.3 - Math.abs(y) * 0.2], [0, 0, 0], [1, 1, 0.4]);
    k.put(g, k.torus(0.32, 0.03, cloth, Math.PI * 2), [0, 0.5, 0.05], [Math.PI / 2 - 0.15, 0, 0]);
    k.put(g, k.box(0.24, 0.16, 0.06, 0.03, '#FFFFFF', { gloss: 0.2 }), [0, -0.3, 0.55], [-0.2, 0, 0]);
  }
  legs(k, g, l, p.legs ?? 'sit');
  arms(k, g, l, p.arms ?? 'down');
  tail(k, g, l);
  const h = head(k, l, p);
  k.put(g, h, [0, 0.92, 0.02]);
  if (l.sugar)
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) k.put(g, k.box(0.05, 0.05, 0.05, 0.01, '#FFFFFF', { gloss: 0.7 }), [s * 0.36 + (i - 1) * 0.06, -0.48 + (i % 2) * 0.05, 0.5], [i, i, 0]);
  return g;
}

function lyingCritter(k: Kit, l: Look, p: Pose): G {
  const g = k.group();
  k.put(g, k.sphere(0.7, l.fur, { gloss: 0.15 }), [0, -0.45, -0.25], [0, 0, 0], [1, 0.72, 1.35]);
  for (const s of [-1, 1]) {
    k.put(g, k.sphere(0.24, l.fur, { gloss: 0.15 }), [s * 0.32, -0.82, 0.75], [0, 0, 0], [1, 0.6, 1.5]);
    k.put(g, k.sphere(0.13, l.belly, { gloss: 0.1 }), [s * 0.32, -0.86, 1.08], [0, 0, 0], [1, 0.7, 0.5]);
    k.put(g, k.sphere(0.3, l.fur, { gloss: 0.15 }), [s * 0.55, -0.75, -0.75], [0, 0, 0], [1, 0.7, 1.2]);
  }
  k.put(g, k.tube([[0.3, -0.7, -1.2], [0.9, -0.9, -1.0], [1.3, -0.88, -0.5], [1.4, -0.85, -0.1]], 0.07, l.fur));
  k.put(g, k.sphere(0.15, l.mane ?? l.fur, { gloss: 0.1 }), [1.42, -0.84, -0.05]);
  const h = head(k, l, { ...p, nod: (p.nod ?? 0) + 0.15 });
  k.put(g, h, [0, -0.18, 0.55]);
  return g;
}

/** A puffy star with a friendly face. */
export function starFriend(k: Kit, colour = '#FFD23F', face: 'smile' | 'wink' | 'sleepy' = 'smile'): G {
  const g = k.group();
  k.put(g, k.star(1, 0.5, 0.25, colour, { gloss: 0.9 }));
  const z = 0.4;
  for (const s of [-1, 1]) {
    if (face === 'wink' && s === 1) k.put(g, arc(k, 0.08, 0.025, true), [s * 0.2, 0.05, z]);
    else if (face === 'sleepy') k.put(g, arc(k, 0.08, 0.025, false), [s * 0.2, 0.1, z]);
    else {
      const e = k.put(g, k.sphere(0.1, INK, { gloss: 0.9 }), [s * 0.2, 0.06, z], [0, 0, 0], [1, 1.2, 0.6]);
      k.put(e, k.sphere(0.035, '#FFFFFF', { gloss: 0 }), [0.03, 0.04, 0.07]);
    }
    k.put(g, k.sphere(0.08, '#FF9E7A', { gloss: 0.1 }), [s * 0.38, -0.1, z - 0.04], [0, 0, 0], [1.2, 0.8, 0.4]);
  }
  k.put(g, arc(k, 0.12, 0.028, false), [0, -0.12, z + 0.01]);
  return g;
}

export function heart(k: Kit, size: number, colour: string): Mesh {
  const T = k.T;
  const s = new T.Shape();
  const h = size;
  s.moveTo(0, -h * 0.55);
  s.bezierCurveTo(-h * 0.1, -h * 0.4, -h * 0.65, -h * 0.05, -h * 0.55, h * 0.25);
  s.bezierCurveTo(-h * 0.45, h * 0.6, -h * 0.05, h * 0.55, 0, h * 0.3);
  s.bezierCurveTo(h * 0.05, h * 0.55, h * 0.45, h * 0.6, h * 0.55, h * 0.25);
  s.bezierCurveTo(h * 0.65, -h * 0.05, h * 0.1, -h * 0.4, 0, -h * 0.55);
  const geo = new T.ExtrudeGeometry(s, { depth: size * 0.2, bevelEnabled: true, bevelThickness: size * 0.1, bevelSize: size * 0.06, bevelSegments: k.seg.bevel, curveSegments: k.seg.curve });
  geo.center();
  return k.mesh(geo, colour, { gloss: 0.8 });
}

/** A sparkling cut gem (the "diamond in the sky"). */
export function diamond(k: Kit, size: number): G {
  const T = k.T;
  const g = k.group();
  const crown = new T.CylinderGeometry(size * 0.55, size, size * 0.35, 8, 1);
  const pavilion = new T.ConeGeometry(size, size * 1.1, 8, 1);
  const mat = new T.MeshPhysicalMaterial({ color: '#BFE9FF', metalness: 0.1, roughness: 0.05, clearcoat: 1, flatShading: true, emissive: new T.Color('#5EC8FF'), emissiveIntensity: 0.35 });
  const top = new T.Mesh(crown, mat);
  top.position.y = size * 0.175;
  const bottom = new T.Mesh(pavilion, mat);
  bottom.rotation.x = Math.PI;
  bottom.position.y = -size * 0.55;
  g.add(top, bottom);
  return g;
}

// ------------------------------------------------------------------ scenery

export function tree(k: Kit, scale = 1, leaf = '#5DBB63', leaf2 = '#4AA55A'): G {
  const g = k.group();
  k.put(g, k.cyl(0.22, 0.34, 2.2, '#A0693E', { gloss: 0.1 }), [0, 0.1, 0]);
  k.put(g, k.cyl(0.08, 0.12, 0.9, '#A0693E', { gloss: 0.1 }), [0.45, 0.9, 0], [0, 0, -0.9]);
  const blobs: [number, number, number, number, string][] = [
    [0, 2.0, 0, 1.0, leaf], [-0.8, 1.6, 0.2, 0.75, leaf2], [0.85, 1.65, 0.1, 0.8, leaf2], [-0.35, 2.55, -0.1, 0.7, leaf2], [0.45, 2.45, 0.25, 0.72, leaf], [0.1, 1.55, 0.6, 0.6, leaf],
  ];
  for (const [x, y, z, r, c] of blobs) k.put(g, k.sphere(r, c, { gloss: 0.1 }), [x, y, z]);
  g.scale.setScalar(scale);
  return g;
}

export function pine(k: Kit, scale = 1, colour = '#2F7D5B', colour2 = '#3E9468'): G {
  const g = k.group();
  k.put(g, k.cyl(0.12, 0.16, 0.6, '#7A5234', { gloss: 0.1 }), [0, -0.7, 0]);
  [0, 0.55, 1.05].forEach((y, i) => k.put(g, k.cone(0.9 - i * 0.22, 1.0, i % 2 ? colour2 : colour, { gloss: 0.1 }), [0, -0.1 + y, 0]));
  g.scale.setScalar(scale);
  return g;
}

export function bush(k: Kit, scale = 1, colour = '#58B868', colour2 = '#6CC979'): G {
  const g = k.group();
  k.put(g, k.sphere(0.55, colour, { gloss: 0.1 }), [0, 0, 0]);
  k.put(g, k.sphere(0.42, colour2, { gloss: 0.1 }), [-0.5, -0.1, 0.1]);
  k.put(g, k.sphere(0.45, colour2, { gloss: 0.1 }), [0.5, -0.08, 0.05]);
  g.scale.setScalar(scale);
  return g;
}

export function flower(k: Kit, petal: string, scale = 1): G {
  const g = k.group();
  k.put(g, k.cyl(0.03, 0.03, 0.5, '#4AA55A'), [0, 0.25, 0]);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    k.put(g, k.sphere(0.09, petal, { gloss: 0.3 }), [Math.cos(a) * 0.1, 0.55 + Math.sin(a) * 0.1, 0.02], [0, 0, 0], [1, 1, 0.5]);
  }
  k.put(g, k.sphere(0.07, '#FFD23F', { gloss: 0.4 }), [0, 0.55, 0.06]);
  g.scale.setScalar(scale);
  return g;
}

export function rock(k: Kit, scale = 1): G {
  const g = k.group();
  k.put(g, k.sphere(0.4, '#B9B4AC', { gloss: 0.1 }), [0, 0, 0], [0, 0, 0], [1.3, 0.7, 1]);
  k.put(g, k.sphere(0.25, '#CFCAC2', { gloss: 0.1 }), [0.35, -0.08, 0.1], [0, 0, 0], [1.2, 0.7, 1]);
  g.scale.setScalar(scale);
  return g;
}

/** A cloud of soft spheres. */
export function cloud(k: Kit, scale = 1, colour = '#FFFFFF'): G {
  const g = k.group();
  const puffs: [number, number, number][] = [[0, 0, 0.6], [-0.65, -0.15, 0.45], [0.65, -0.12, 0.5], [-0.25, 0.3, 0.45], [0.3, 0.28, 0.42]];
  for (const [x, y, r] of puffs) k.put(g, k.sphere(r, colour, { gloss: 0.1 }), [x, y, 0], [0, 0, 0], [1, 0.85, 0.8]);
  g.scale.setScalar(scale);
  return g;
}

/** A rope net draped over something about `r` wide, hanging from a rope above. */
export function net(k: Kit, r: number, ropeTop: number): G {
  const g = k.group();
  const rope = '#C9965A';
  for (let i = 1; i <= 4; i++) {
    const a = (i / 5) * (Math.PI / 2);
    k.put(g, k.torus(Math.sin(a) * r, 0.035, rope), [0, Math.cos(a) * r, 0], [Math.PI / 2, 0, 0]);
  }
  for (let i = 0; i < 10; i++) {
    const b = (i / 10) * Math.PI * 2;
    const pts: V3[] = [];
    for (let j = 0; j <= 6; j++) {
      const a = (j / 6) * (Math.PI / 2) * 1.05;
      pts.push([Math.sin(a) * r * Math.cos(b), Math.cos(a) * r, Math.sin(a) * r * Math.sin(b)]);
    }
    k.put(g, k.tube(pts, 0.035, rope));
  }
  k.put(g, k.cyl(0.04, 0.04, ropeTop - r, rope), [0, r + (ropeTop - r) / 2, 0]);
  return g;
}

/** Ground: a huge gently curved hill, so the horizon is soft. */
export function ground(k: Kit, colour: string, y = -1): Mesh {
  const m = k.sphere(60, colour, { gloss: 0.05 });
  m.position.set(0, y - 60, 0);
  return m;
}
