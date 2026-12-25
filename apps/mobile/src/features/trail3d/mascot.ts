import * as THREE from 'three';
import { Piece, figureMaterial, unitShapes } from './models';

/**
 * The child's buddy as a little 3D figure that stands on the next day's stone. Built in code from
 * simple rounded shapes (no model files), in the colours of the buddy's picture in packages/art,
 * so it matches the rest of the app. About 2 world units tall; its origin is between its feet.
 *
 * The shapes are merged into six meshes (body, head, two arms, tail, shadow), so the whole figure
 * costs six draw calls. The same figures, without the waving, are the teddy presents.
 */

export type MascotKind =
  | 'lion'
  | 'bunny'
  | 'panda'
  | 'fox'
  | 'owl'
  | 'elephant'
  | 'koala'
  | 'tiger'
  // Teddies that are month presents only (not buddies a child can pick).
  | 'bear'
  | 'polar';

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
  /** Muzzle under the nose; owls, elephants and koalas have none. */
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
  bear: { main: BROWN, light: '#E8C9A0', feet: BROWN, arms: BROWN, muzzle: true },
  polar: { main: WHITE, light: CREAM, feet: WHITE, arms: WHITE, muzzle: true },
};

const BUDDY_KINDS: readonly string[] = ['lion', 'bunny', 'panda', 'fox', 'owl', 'elephant', 'koala', 'tiger'];
export const isMascotKind = (k: string): k is MascotKind => BUDDY_KINDS.includes(k);

export interface Mascot {
  group: THREE.Group;
  /**
   * Moves the figure. `walking` (0 to 1) blends in hopping; `facing` turns it a little (radians).
   */
  update: (timeMs: number, x: number, y: number, z: number, walking: number, facing: number) => void;
  /** Holds the arms still at these angles (radians; 0.5 and -0.5 hang down), for pictures. */
  setArms: (left: number, right: number) => void;
  dispose: () => void;
}

/** How much bigger the head-only buddy is than the head on the whole figure, so it reads on the trail. */
const HEAD_ONLY_SCALE = 1.45;

export function createMascot(
  kind: MascotKind,
  options: { wave?: boolean; blink?: boolean; headOnly?: boolean } = {},
): Mascot {
  const headOnly = options.headOnly ?? false;
  const wave = (options.wave ?? true) && !headOnly;
  const look = LOOKS[kind];
  const { ball, cone, tube, box, disc } = unitShapes();
  const material = figureMaterial();
  const geometries: THREE.BufferGeometry[] = [];
  const mesh = (piece: Piece) => {
    const m = piece.build(material);
    geometries.push(m.geometry);
    return m;
  };

  const group = new THREE.Group();
  // Tilted back a little so the face looks up at the camera, which is above and behind.
  const figure = new THREE.Group();
  figure.rotation.x = -0.28;
  group.add(figure);

  // A soft shadow on the stone.
  const shadowMat = new THREE.MeshBasicMaterial({ color: INK, transparent: true, opacity: 0.2, depthWrite: false });
  const shadow = new THREE.Mesh(disc, shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  shadow.scale.set(0.62, 0.5, 1);
  group.add(shadow);

  // Body, belly and feet (not drawn for the head-only buddy).
  if (!headOnly) {
    const body = new Piece()
      .add(ball, look.main, [0, 0.62, 0], [0.5, 0.52, 0.46])
      .add(ball, look.light, [0, 0.58, 0.3], [0.34, 0.38, 0.2])
      .pair(ball, look.feet, [0.24, 0.12, 0.1], [0.17, 0.12, 0.23]);
    if (kind === 'tiger') body.pair(box, INK, [0.45, 0.66, -0.05], [0.04, 0.05, 0.18], [0, 0.6, 0]);
    figure.add(mesh(body));
  }

  // Arms (wings for the owl): each its own mesh so it can wave. Pivot at the shoulder. The
  // head-only buddy keeps empty pivots, so the rest of the code stays the same.
  const armScale: [number, number, number] = kind === 'owl' ? [0.12, 0.34, 0.22] : [0.13, 0.24, 0.13];
  const arm = (side: 1 | -1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.4, 0.86, 0.05);
    if (!headOnly) pivot.add(mesh(new Piece().add(ball, look.arms, [side * 0.06, -0.16, 0], armScale)));
    figure.add(pivot);
    return pivot;
  };
  const armL = arm(1);
  const armR = arm(-1);

  // Head: big, as in the pictures.
  const headPiece = new Piece().add(ball, look.main, [0, 0, 0], [0.6, 0.54, 0.54]);
  const eyeY = 0.1;
  const eyeX = kind === 'owl' ? 0.22 : 0.2;
  const eyeZ = kind === 'owl' ? 0.56 : 0.47;
  if (look.muzzle) {
    headPiece.add(ball, look.light, [0, -0.13, 0.44], [0.27, 0.19, 0.15]);
    headPiece.add(ball, INK, [0, -0.05, 0.58], [0.08, 0.06, 0.05]);
  }
  // Eyes shut (for the blink picture): flat lines, no shine.
  const shut = options.blink ? 0.2 : 1;
  if (kind === 'owl') {
    headPiece.add(ball, look.light, [0, -0.02, 0.36], [0.46, 0.36, 0.22]);
    headPiece.pair(ball, WHITE, [eyeX, eyeY, 0.5], [0.17, 0.17 * shut, 0.08]);
    headPiece.add(cone, YELLOW, [0, -0.1, 0.6], [0.07, 0.16, 0.07], [Math.PI / 2 + 0.4, 0, 0]);
  }
  if (kind === 'panda') headPiece.pair(ball, INK, [0.21, eyeY - 0.02, 0.43], [0.14, 0.17, 0.08], [0, 0, -0.5]);
  if (options.blink) headPiece.pair(ball, INK, [eyeX, eyeY - 0.01, eyeZ + 0.01], [0.08, 0.018, 0.05]);
  else {
    headPiece.pair(ball, kind === 'panda' ? WHITE : INK, [eyeX, eyeY, eyeZ], [0.07, 0.09, 0.05]);
    if (kind === 'panda') headPiece.pair(ball, INK, [eyeX, eyeY, eyeZ + 0.03], [0.04, 0.05, 0.03]);
    headPiece.pair(ball, WHITE, [eyeX - 0.025, eyeY + 0.035, eyeZ + 0.04], [0.022, 0.022, 0.015]);
  }
  if (kind !== 'owl') headPiece.pair(ball, PINK, [0.36, -0.08, 0.4], [0.09, 0.05, 0.03], [0, 0.6, 0]);

  // What makes each animal itself.
  const tailPiece = new Piece();
  switch (kind) {
    case 'bunny':
      headPiece.pair(ball, look.main, [0.2, 0.68, -0.05], [0.12, 0.4, 0.08], [0, 0, -0.12]);
      headPiece.pair(ball, PINK, [0.2, 0.68, 0.01], [0.065, 0.3, 0.04], [0, 0, -0.12]);
      tailPiece.add(ball, WHITE, [0, 0, 0], [0.14, 0.14, 0.14]);
      break;
    case 'lion':
      // A ring of fluffy mane behind the head.
      for (let k = 0; k < 12; k += 1) {
        const a = (k / 12) * Math.PI * 2;
        headPiece.add(ball, BROWN, [Math.cos(a) * 0.56, Math.sin(a) * 0.5, -0.14], [0.22, 0.22, 0.16]);
      }
      headPiece.pair(ball, look.main, [0.36, 0.42, 0.02], [0.12, 0.12, 0.07]);
      tailPiece.add(tube, look.main, [0, 0.12, -0.12], [0.04, 0.36, 0.04], [-0.9, 0, 0]);
      tailPiece.add(ball, BROWN, [0, 0.26, -0.3], [0.1, 0.1, 0.1]);
      break;
    case 'panda':
      headPiece.pair(ball, INK, [0.4, 0.42, -0.02], [0.15, 0.15, 0.09]);
      tailPiece.add(ball, WHITE, [0, 0, 0], [0.1, 0.1, 0.1]);
      break;
    case 'bear':
    case 'polar':
      headPiece.pair(ball, look.main, [0.38, 0.4, -0.02], [0.15, 0.15, 0.09]);
      headPiece.pair(ball, look.light, [0.38, 0.4, 0.04], [0.08, 0.08, 0.05]);
      tailPiece.add(ball, look.main, [0, 0, 0], [0.1, 0.1, 0.1]);
      break;
    case 'fox':
      // Big pointed ears, cream inside, dark tips.
      headPiece.pair(cone, look.main, [0.33, 0.6, -0.04], [0.21, 0.46, 0.12], [0, 0, -0.3]);
      headPiece.pair(cone, CREAM, [0.32, 0.57, 0.04], [0.11, 0.3, 0.05], [0, 0, -0.3]);
      headPiece.pair(cone, INK, [0.42, 0.78, -0.04], [0.085, 0.14, 0.06], [0, 0, -0.3]);
      tailPiece.add(ball, look.main, [0, 0.18, -0.18], [0.2, 0.36, 0.2], [-0.8, 0, 0]);
      tailPiece.add(ball, WHITE, [0, 0.4, -0.38], [0.12, 0.14, 0.12], [-0.8, 0, 0]);
      break;
    case 'owl':
      headPiece.pair(cone, look.main, [0.34, 0.5, -0.04], [0.09, 0.2, 0.08], [0, 0, -0.35]);
      break;
    case 'elephant': {
      headPiece.pair(ball, look.main, [0.56, 0.02, -0.08], [0.1, 0.38, 0.34], [0, 0.35, 0]);
      headPiece.pair(ball, PINK, [0.6, 0.02, 0.0], [0.04, 0.26, 0.22], [0, 0.35, 0]);
      // The trunk: a few rounded pieces curling down and out.
      const bits: [number, number, number][] = [
        [-0.08, 0.52, 0.15],
        [-0.24, 0.6, 0.12],
        [-0.38, 0.62, 0.1],
        [-0.5, 0.56, 0.085],
      ];
      for (const [y, z, r] of bits) headPiece.add(ball, look.main, [0, y, z], [r, r, r]);
      tailPiece.add(tube, look.main, [0, -0.05, -0.05], [0.03, 0.24, 0.03], [-0.5, 0, 0]);
      break;
    }
    case 'koala':
      headPiece.pair(ball, look.main, [0.5, 0.36, -0.04], [0.24, 0.24, 0.12]);
      headPiece.pair(ball, WHITE, [0.5, 0.36, 0.05], [0.15, 0.15, 0.06]);
      headPiece.add(ball, INK, [0, -0.06, 0.52], [0.11, 0.15, 0.08]);
      break;
    case 'tiger':
      headPiece.pair(ball, look.main, [0.36, 0.42, 0.02], [0.13, 0.13, 0.07]);
      headPiece.pair(ball, INK, [0.36, 0.42, 0.06], [0.06, 0.06, 0.04]);
      // Stripes on the forehead and the cheeks.
      headPiece.add(box, INK, [0, 0.42, 0.33], [0.05, 0.14, 0.04], [0.6, 0, 0]);
      headPiece.pair(box, INK, [0.15, 0.4, 0.34], [0.04, 0.1, 0.04], [0.6, 0, 0.35]);
      headPiece.pair(box, INK, [0.5, 0.02, 0.22], [0.03, 0.05, 0.12], [0, 0.9, 0]);
      tailPiece.add(tube, look.main, [0, 0.12, -0.12], [0.05, 0.38, 0.05], [-0.9, 0, 0]);
      tailPiece.add(tube, INK, [0, 0.24, -0.28], [0.055, 0.06, 0.055], [-0.9, 0, 0]);
      break;
  }

  const head = new THREE.Group();
  // The head-only buddy sits on the ground: its chin just above the stone.
  head.position.y = headOnly ? 0.56 * HEAD_ONLY_SCALE : 1.42;
  if (headOnly) head.scale.setScalar(HEAD_ONLY_SCALE);
  head.add(mesh(headPiece));
  figure.add(head);
  const tail = new THREE.Group();
  tail.position.set(0, 0.45, -0.42);
  if (!tailPiece.empty && !headOnly) tail.add(mesh(tailPiece));
  figure.add(tail);
  if (headOnly) shadow.scale.set(0.8, 0.6, 1);
  const update = (timeMs: number, x: number, y: number, z: number, walking: number, facing: number) => {
    const t = timeMs / 1000;
    // Hopping while walking; a slow breath and a little sway when standing.
    const hop = Math.abs(Math.sin(t * 7)) * 0.32 * walking;
    const breath = Math.sin(t * 2.2) * 0.025 * (1 - walking);
    group.position.set(x, y, z);
    group.rotation.y = facing;
    figure.position.y = hop;
    figure.scale.set(1 - breath * 0.5, 1 + breath, 1 - breath * 0.5);
    head.rotation.z = Math.sin(t * 1.3) * 0.08 * (1 - walking);
    // A friendly wave every few seconds while waiting.
    const waving = wave ? (1 - walking) * Math.max(0, Math.sin(t * 0.9)) ** 6 : 0;
    armL.rotation.z = 0.5 + waving * 1.9 + Math.sin(t * 10) * 0.25 * waving;
    armR.rotation.z = -0.5 - Math.sin(t * 7) * 0.4 * walking;
    tail.rotation.y = Math.sin(t * 4) * 0.3;
    const base = headOnly ? [0.8, 0.6] : [0.62, 0.5];
    shadow.scale.set(base[0]! - hop * 0.4, base[1]! - hop * 0.3, 1);
  };

  return {
    group,
    update,
    setArms: (left, right) => {
      armL.rotation.z = left;
      armR.rotation.z = right;
    },
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      material.dispose();
      shadowMat.dispose();
    },
  };
}
