import * as THREE from 'three';

/**
 * The child's buddy as a little 3D figure that stands on the next day's stone. Built in code from
 * simple rounded shapes (no model files), in the colours of the buddy's picture in packages/art,
 * so it matches the rest of the app. About 2 world units tall; its origin is between its feet.
 */

export type MascotKind = 'lion' | 'bunny' | 'panda' | 'fox' | 'owl' | 'elephant' | 'koala' | 'tiger';

const INK = '#2B2D42';
const CREAM = '#FFF8E7';
const WHITE = '#FFFFFF';
const PINK = '#F15BB5';
const BROWN = '#A9714B';
const YELLOW = '#FFC93C';
const ORANGE = '#FF9F1C';
const GREY = '#9AA0A6';

interface Look {
  main: string;
  light: string;
  feet: string;
  arms: string;
  /** Muzzle under the nose; owls and elephants have none. */
  muzzle: boolean;
}

const LOOKS: Record<MascotKind, Look> = {
  bunny: { main: CREAM, light: WHITE, feet: CREAM, arms: CREAM, muzzle: true },
  lion: { main: YELLOW, light: CREAM, feet: YELLOW, arms: YELLOW, muzzle: true },
  panda: { main: WHITE, light: WHITE, feet: INK, arms: INK, muzzle: true },
  fox: { main: ORANGE, light: WHITE, feet: INK, arms: ORANGE, muzzle: true },
  owl: { main: BROWN, light: CREAM, feet: YELLOW, arms: BROWN, muzzle: false },
  elephant: { main: GREY, light: '#C9CDD2', feet: GREY, arms: GREY, muzzle: false },
  koala: { main: GREY, light: CREAM, feet: GREY, arms: GREY, muzzle: false },
  tiger: { main: ORANGE, light: CREAM, feet: ORANGE, arms: ORANGE, muzzle: true },
};

export const isMascotKind = (k: string): k is MascotKind => k in LOOKS;

export interface Mascot {
  group: THREE.Group;
  /**
   * Moves the figure. `walking` (0 to 1) blends in hopping; `facing` turns it a little (radians).
   */
  update: (timeMs: number, x: number, y: number, z: number, walking: number, facing: number) => void;
  dispose: () => void;
}

export function createMascot(kind: MascotKind): Mascot {
  const look = LOOKS[kind];
  const disposables: { dispose: () => void }[] = [];
  const ball = new THREE.IcosahedronGeometry(1, 2);
  const cone = new THREE.ConeGeometry(1, 1, 10);
  const tube = new THREE.CylinderGeometry(1, 1, 1, 10);
  const box = new THREE.BoxGeometry(1, 1, 1);
  const disc = new THREE.CircleGeometry(1, 20);
  disposables.push(ball, cone, tube, box, disc);
  const materials = new Map<string, THREE.MeshLambertMaterial>();
  const mat = (c: string) => {
    let m = materials.get(c);
    if (!m) {
      m = new THREE.MeshLambertMaterial({ color: c });
      materials.set(c, m);
      disposables.push(m);
    }
    return m;
  };

  /** Adds a shape to `parent`. Scale is the shape's half-size on each axis for balls. */
  const part = (
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    colour: string,
    pos: [number, number, number],
    scale: [number, number, number],
    rot: [number, number, number] = [0, 0, 0],
  ) => {
    const m = new THREE.Mesh(geo, mat(colour));
    m.position.set(...pos);
    m.scale.set(...scale);
    m.rotation.set(...rot);
    parent.add(m);
    return m;
  };
  /** A pair, mirrored left and right (x and z-rotation flipped). */
  const pair = (
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    colour: string,
    pos: [number, number, number],
    scale: [number, number, number],
    rot: [number, number, number] = [0, 0, 0],
  ) => {
    part(parent, geo, colour, pos, scale, rot);
    part(parent, geo, colour, [-pos[0], pos[1], pos[2]], scale, [rot[0], -rot[1], -rot[2]]);
  };

  const group = new THREE.Group();
  // Tilted back a little so the face looks up at the camera, which is above and behind.
  const figure = new THREE.Group();
  figure.rotation.x = -0.28;
  group.add(figure);

  // A soft shadow on the stone.
  const shadowMat = new THREE.MeshBasicMaterial({ color: INK, transparent: true, opacity: 0.2, depthWrite: false });
  disposables.push(shadowMat);
  const shadow = new THREE.Mesh(disc, shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  shadow.scale.set(0.62, 0.5, 1);
  group.add(shadow);

  // Body.
  const body = new THREE.Group();
  figure.add(body);
  part(body, ball, look.main, [0, 0.62, 0], [0.5, 0.52, 0.46]);
  part(body, ball, look.light, [0, 0.58, 0.3], [0.34, 0.38, 0.2]);
  pair(body, ball, look.feet, [0.24, 0.12, 0.1], [0.17, 0.12, 0.23]);
  const armL = part(body, ball, look.arms, [0.46, 0.7, 0.05], [0.13, 0.24, 0.13], [0, 0, 0.5]);
  const armR = part(body, ball, look.arms, [-0.46, 0.7, 0.05], [0.13, 0.24, 0.13], [0, 0, -0.5]);

  // Head: big, as in the pictures.
  const head = new THREE.Group();
  head.position.y = 1.42;
  figure.add(head);
  part(head, ball, look.main, [0, 0, 0], [0.6, 0.54, 0.54]);
  const eyeY = 0.1;
  const eyeX = kind === 'owl' ? 0.22 : 0.2;
  const eyeZ = 0.47;
  if (look.muzzle) {
    part(head, ball, look.light, [0, -0.13, 0.44], [0.27, 0.19, 0.15]);
    part(head, ball, INK, [0, -0.05, 0.58], [0.08, 0.06, 0.05]);
  }
  // Eyes, each with a white sparkle. Owls get big round eye discs; pandas get dark patches.
  if (kind === 'owl') {
    part(head, ball, look.light, [0, -0.02, 0.36], [0.46, 0.36, 0.22]);
    pair(head, ball, WHITE, [eyeX, eyeY, 0.5], [0.17, 0.17, 0.08]);
    part(head, cone, YELLOW, [0, -0.1, 0.6], [0.07, 0.16, 0.07], [Math.PI / 2 + 0.4, 0, 0]);
  }
  if (kind === 'panda') pair(head, ball, INK, [0.21, eyeY - 0.02, 0.43], [0.14, 0.17, 0.08], [0, 0, -0.5]);
  const eyeColour = kind === 'panda' ? WHITE : INK;
  pair(head, ball, eyeColour, [eyeX, eyeY, kind === 'owl' ? 0.56 : eyeZ], [0.07, 0.09, 0.05]);
  if (kind === 'panda') pair(head, ball, INK, [eyeX, eyeY, eyeZ + 0.03], [0.04, 0.05, 0.03]);
  pair(head, ball, WHITE, [eyeX - 0.025, eyeY + 0.035, (kind === 'owl' ? 0.56 : eyeZ) + 0.04], [0.022, 0.022, 0.015]);
  if (kind !== 'owl') pair(head, ball, PINK, [0.36, -0.08, 0.4], [0.09, 0.05, 0.03], [0, 0.6, 0]);

  // What makes each buddy itself.
  const tail = new THREE.Group();
  tail.position.set(0, 0.45, -0.42);
  body.add(tail);
  switch (kind) {
    case 'bunny':
      pair(head, ball, look.main, [0.2, 0.68, -0.05], [0.12, 0.4, 0.08], [0, 0, -0.12]);
      pair(head, ball, PINK, [0.2, 0.68, 0.01], [0.065, 0.3, 0.04], [0, 0, -0.12]);
      part(tail, ball, WHITE, [0, 0, 0], [0.14, 0.14, 0.14]);
      break;
    case 'lion': {
      // A ring of fluffy mane behind the head.
      for (let k = 0; k < 12; k += 1) {
        const a = (k / 12) * Math.PI * 2;
        part(head, ball, BROWN, [Math.cos(a) * 0.56, Math.sin(a) * 0.5, -0.14], [0.22, 0.22, 0.16]);
      }
      pair(head, ball, look.main, [0.36, 0.42, 0.02], [0.12, 0.12, 0.07]);
      part(tail, tube, look.main, [0, 0.12, -0.12], [0.04, 0.36, 0.04], [-0.9, 0, 0]);
      part(tail, ball, BROWN, [0, 0.26, -0.3], [0.1, 0.1, 0.1]);
      break;
    }
    case 'panda':
      pair(head, ball, INK, [0.4, 0.42, -0.02], [0.15, 0.15, 0.09]);
      part(tail, ball, WHITE, [0, 0, 0], [0.1, 0.1, 0.1]);
      break;
    case 'fox':
      // Big pointed ears, cream inside, dark tips.
      pair(head, cone, look.main, [0.33, 0.6, -0.04], [0.21, 0.46, 0.12], [0, 0, -0.3]);
      pair(head, cone, CREAM, [0.32, 0.57, 0.04], [0.11, 0.3, 0.05], [0, 0, -0.3]);
      pair(head, cone, INK, [0.42, 0.78, -0.04], [0.085, 0.14, 0.06], [0, 0, -0.3]);
      part(tail, ball, look.main, [0, 0.18, -0.18], [0.2, 0.36, 0.2], [-0.8, 0, 0]);
      part(tail, ball, WHITE, [0, 0.4, -0.38], [0.12, 0.14, 0.12], [-0.8, 0, 0]);
      break;
    case 'owl':
      pair(head, cone, look.main, [0.34, 0.5, -0.04], [0.09, 0.2, 0.08], [0, 0, -0.35]);
      // Wings instead of arms.
      armL.scale.set(0.12, 0.34, 0.22);
      armR.scale.set(0.12, 0.34, 0.22);
      break;
    case 'elephant': {
      pair(head, ball, look.main, [0.56, 0.02, -0.08], [0.1, 0.38, 0.34], [0, 0.35, 0]);
      pair(head, ball, PINK, [0.6, 0.02, 0.0], [0.04, 0.26, 0.22], [0, 0.35, 0]);
      // The trunk: a few rounded pieces curling down and out.
      const bits: [number, number, number][] = [
        [-0.08, 0.52, 0.15],
        [-0.24, 0.6, 0.12],
        [-0.38, 0.62, 0.1],
        [-0.5, 0.56, 0.085],
      ];
      for (const [y, z, r] of bits) part(head, ball, look.main, [0, y, z], [r, r, r]);
      part(tail, tube, look.main, [0, -0.05, -0.05], [0.03, 0.24, 0.03], [-0.5, 0, 0]);
      break;
    }
    case 'koala':
      pair(head, ball, look.main, [0.5, 0.36, -0.04], [0.24, 0.24, 0.12]);
      pair(head, ball, WHITE, [0.5, 0.36, 0.05], [0.15, 0.15, 0.06]);
      part(head, ball, INK, [0, -0.06, 0.52], [0.11, 0.15, 0.08]);
      break;
    case 'tiger':
      pair(head, ball, look.main, [0.36, 0.42, 0.02], [0.13, 0.13, 0.07]);
      pair(head, ball, INK, [0.36, 0.42, 0.06], [0.06, 0.06, 0.04]);
      // Stripes on the forehead and the cheeks.
      part(head, box, INK, [0, 0.42, 0.33], [0.05, 0.14, 0.04], [0.6, 0, 0]);
      pair(head, box, INK, [0.15, 0.4, 0.34], [0.04, 0.1, 0.04], [0.6, 0, 0.35]);
      pair(head, box, INK, [0.5, 0.02, 0.22], [0.03, 0.05, 0.12], [0, 0.9, 0]);
      pair(body, box, INK, [0.45, 0.66, -0.05], [0.04, 0.05, 0.18], [0, 0.6, 0]);
      part(tail, tube, look.main, [0, 0.12, -0.12], [0.05, 0.38, 0.05], [-0.9, 0, 0]);
      part(tail, tube, INK, [0, 0.24, -0.28], [0.055, 0.06, 0.055], [-0.9, 0, 0]);
      break;
  }

  const update = (timeMs: number, x: number, y: number, z: number, walking: number, facing: number) => {
    const s = timeMs / 1000;
    // Hopping while walking; a slow breath and a little sway when standing.
    const hop = Math.abs(Math.sin(s * 7)) * 0.32 * walking;
    const breath = Math.sin(s * 2.2) * 0.025 * (1 - walking);
    group.position.set(x, y, z);
    group.rotation.y = facing;
    figure.position.y = hop;
    figure.scale.set(1 - breath * 0.5, 1 + breath, 1 - breath * 0.5);
    head.rotation.z = Math.sin(s * 1.3) * 0.08 * (1 - walking);
    // A friendly wave every few seconds while waiting.
    const wave = (1 - walking) * Math.max(0, Math.sin(s * 0.9)) ** 6;
    armL.rotation.z = 0.5 + wave * 1.9 + Math.sin(s * 10) * 0.25 * wave;
    armR.rotation.z = -0.5 - Math.sin(s * 7) * 0.4 * walking;
    tail.rotation.y = Math.sin(s * 4) * 0.3;
    shadow.scale.set(0.62 - hop * 0.4, 0.5 - hop * 0.3, 1);
  };

  return {
    group,
    update,
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}
