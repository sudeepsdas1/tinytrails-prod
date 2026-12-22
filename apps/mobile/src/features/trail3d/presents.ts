import * as THREE from 'three';
import { createMascot, type MascotKind } from './mascot';
import { Piece, figureMaterial, unitShapes } from './models';

/**
 * The month presents: on the last day of every month (day 30, 60, ...) the month's toy from the
 * curriculum (`level1Months[i].toy`, the same toys as in Memories) waits beside the stone on a
 * wrapped gift box. Teddies are the animal figures; the rest are simple toy vehicles. Built only
 * when that part of the trail is loaded, and gone once the day is finished (the toy is then in
 * Memories).
 */

export type ToyModel =
  | { kind: 'teddy'; animal: MascotKind }
  | { kind: 'car' | 'racer' | 'bus' | 'fire' | 'train' | 'rickshaw'; colour: string }
  | { kind: 'box' };

const COLOURS: Record<string, string> = {
  red: '#FF6B6B',
  blue: '#5BC0EB',
  green: '#73C064',
  yellow: '#FFC93C',
  gold: '#F2B92F',
  brown: '#A9714B',
  orange: '#FF9F1C',
  pink: '#F15BB5',
  purple: '#9B5DE5',
};

/** Reads the curriculum's toy text ("a little red car", "a panda teddy") into a model to build. */
export function toyModelFor(toy: string): ToyModel {
  const text = toy.toLowerCase();
  const colourWord = Object.keys(COLOURS).find((c) => new RegExp(`\\b${c}\\b`).test(text));
  const colour = (fallback: string) => (colourWord ? COLOURS[colourWord]! : fallback);
  if (/\bteddy\b|\bbear\b/.test(text)) {
    if (/polar/.test(text)) return { kind: 'teddy', animal: 'polar' };
    const animals: MascotKind[] = ['panda', 'bunny', 'elephant', 'lion', 'koala', 'tiger', 'fox', 'owl'];
    const animal = animals.find((a) => text.includes(a));
    return { kind: 'teddy', animal: animal ?? (/rabbit/.test(text) ? 'bunny' : 'bear') };
  }
  if (/fire engine|fire truck/.test(text)) return { kind: 'fire', colour: COLOURS.red! };
  if (/rickshaw/.test(text)) return { kind: 'rickshaw', colour: colour(COLOURS.yellow!) };
  if (/racing/.test(text)) return { kind: 'racer', colour: colour(COLOURS.gold!) };
  if (/\bbus\b/.test(text)) return { kind: 'bus', colour: colour(COLOURS.blue!) };
  if (/train/.test(text)) return { kind: 'train', colour: colour(COLOURS.green!) };
  if (/\bcar\b/.test(text)) return { kind: 'car', colour: colour(COLOURS.red!) };
  return { kind: 'box' };
}

const INK = '#2B2D42';
const HUB = '#D9DDE2';
const GLASS = '#CDEBFF';
const LIGHT = '#FFF4C2';

/** Four (or three) wheels with light hubs, axles along x. */
function wheels(p: Piece, xs: number[], zs: number[], r: number) {
  const { wheel } = unitShapes();
  for (const x of xs)
    for (const z of zs) {
      p.add(wheel, INK, [x, r, z], [0.14, r, r]);
      p.add(wheel, HUB, [x + Math.sign(x) * 0.02, r, z], [0.13, r * 0.45, r * 0.45]);
    }
}

/** A toy vehicle, about 1.1 units long, facing the camera (+z). */
function vehicle(kind: Exclude<ToyModel['kind'], 'teddy' | 'box'>, colour: string): Piece {
  const { box, tube, ball, cone } = unitShapes();
  const p = new Piece();
  switch (kind) {
    case 'car':
      p.add(box, colour, [0, 0.32, 0], [0.62, 0.26, 1.1]);
      p.add(box, colour, [0, 0.56, -0.08], [0.54, 0.26, 0.6]);
      p.add(box, GLASS, [0, 0.58, 0.23], [0.48, 0.18, 0.02]);
      p.pair(box, GLASS, [0.275, 0.58, -0.08], [0.02, 0.18, 0.46]);
      p.pair(box, LIGHT, [0.2, 0.34, 0.56], [0.12, 0.08, 0.02]);
      wheels(p, [-0.33, 0.33], [-0.34, 0.34], 0.17);
      break;
    case 'racer':
      p.add(box, colour, [0, 0.24, 0], [0.56, 0.18, 1.2]);
      p.add(cone, colour, [0, 0.24, 0.7], [0.26, 0.4, 0.1], [Math.PI / 2, 0, 0]);
      p.add(box, colour, [0, 0.5, -0.56], [0.7, 0.05, 0.18]);
      p.pair(box, INK, [0.24, 0.4, -0.56], [0.04, 0.2, 0.06]);
      p.add(ball, '#FF6B6B', [0, 0.42, -0.08], [0.16, 0.16, 0.16]);
      p.add(box, GLASS, [0, 0.42, 0.07], [0.22, 0.08, 0.02]);
      wheels(p, [-0.34, 0.34], [-0.4, 0.38], 0.16);
      break;
    case 'bus':
      p.add(box, colour, [0, 0.55, 0], [0.7, 0.62, 1.5]);
      p.add(box, '#FFFFFF', [0, 0.32, 0], [0.71, 0.08, 1.51]);
      p.add(box, GLASS, [0, 0.66, 0.751], [0.6, 0.26, 0.02]);
      for (const z of [-0.5, -0.17, 0.16, 0.48]) p.pair(box, GLASS, [0.355, 0.68, z], [0.02, 0.22, 0.24]);
      p.pair(box, LIGHT, [0.24, 0.36, 0.752], [0.12, 0.08, 0.02]);
      wheels(p, [-0.36, 0.36], [-0.48, 0.48], 0.18);
      break;
    case 'fire':
      p.add(box, colour, [0, 0.42, -0.12], [0.68, 0.4, 1.1]);
      p.add(box, colour, [0, 0.56, 0.52], [0.68, 0.6, 0.44]);
      p.add(box, GLASS, [0, 0.68, 0.745], [0.56, 0.22, 0.02]);
      p.add(box, '#FFFFFF', [0, 0.34, -0.12], [0.69, 0.06, 1.11]);
      // Ladder on top, and a blue light on the cab.
      p.pair(box, '#D9DDE2', [0.16, 0.7, -0.15], [0.04, 0.04, 1.0]);
      for (const z of [-0.55, -0.35, -0.15, 0.05, 0.25]) p.add(box, '#D9DDE2', [0, 0.7, z], [0.32, 0.03, 0.04]);
      p.add(ball, '#5BC0EB', [0, 0.9, 0.52], [0.08, 0.08, 0.08]);
      wheels(p, [-0.35, 0.35], [-0.42, 0.42], 0.18);
      break;
    case 'train':
      // An engine: a round boiler, a cab at the back, a chimney at the front.
      p.add(tube, colour, [0, 0.48, 0.12], [0.3, 0.8, 0.3], [Math.PI / 2, 0, 0]);
      p.add(tube, INK, [0, 0.48, 0.53], [0.22, 0.03, 0.22], [Math.PI / 2, 0, 0]);
      p.add(box, colour, [0, 0.62, -0.42], [0.66, 0.66, 0.46]);
      p.add(box, '#FF6B6B', [0, 0.98, -0.42], [0.74, 0.06, 0.54]);
      p.pair(box, GLASS, [0.335, 0.72, -0.42], [0.02, 0.22, 0.26]);
      p.add(tube, INK, [0, 0.86, 0.32], [0.09, 0.3, 0.09]);
      p.add(box, '#FF6B6B', [0, 0.18, 0], [0.62, 0.12, 1.3]);
      wheels(p, [-0.33, 0.33], [-0.42, 0, 0.38], 0.16);
      break;
    case 'rickshaw':
      p.add(ball, colour, [0, 0.5, -0.05], [0.42, 0.34, 0.6]);
      p.add(box, '#73C064', [0, 0.32, -0.05], [0.8, 0.12, 1.1]);
      // The black canopy.
      p.add(ball, INK, [0, 0.82, -0.12], [0.44, 0.22, 0.56]);
      p.add(box, GLASS, [0, 0.66, 0.4], [0.5, 0.2, 0.02]);
      p.add(ball, LIGHT, [0, 0.5, 0.58], [0.08, 0.08, 0.04]);
      wheels(p, [0], [0.46], 0.16);
      wheels(p, [-0.36, 0.36], [-0.4], 0.16);
      break;
  }
  return p;
}

export interface Present {
  group: THREE.Group;
  update: (timeMs: number) => void;
  dispose: () => void;
}

/** The toy on its gift box. `x, z` is where it stands; it faces the camera. */
export function createPresent(model: ToyModel, x: number, z: number): Present {
  const { box } = unitShapes();
  const material = figureMaterial();
  const geometries: THREE.BufferGeometry[] = [];
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  // The wrapped box: pink with a yellow ribbon and a bow.
  const wrap = new Piece()
    .add(box, '#F15BB5', [0, 0.32, 0], [1.0, 0.64, 1.0])
    .add(box, '#FFC93C', [0, 0.32, 0], [0.18, 0.66, 1.02])
    .add(box, '#FFC93C', [0, 0.32, 0], [1.02, 0.66, 0.18])
    .add(box, '#FFC93C', [0, 0.68, 0], [0.5, 0.08, 0.16], [0, 0, 0.5])
    .add(box, '#FFC93C', [0, 0.68, 0], [0.5, 0.08, 0.16], [0, 0, -0.5]);
  const wrapMesh = wrap.build(material);
  geometries.push(wrapMesh.geometry);
  group.add(wrapMesh);

  // The toy stands on the box.
  const toy = new THREE.Group();
  toy.position.y = 0.64;
  group.add(toy);
  let teddy: ReturnType<typeof createMascot> | null = null;
  if (model.kind === 'teddy') {
    teddy = createMascot(model.animal, { wave: false });
    teddy.group.scale.setScalar(0.62);
    toy.add(teddy.group);
  } else if (model.kind !== 'box') {
    const m = vehicle(model.kind, model.colour).build(material);
    geometries.push(m.geometry);
    m.rotation.x = -0.25; // tipped towards the camera, like the buddy
    m.scale.setScalar(1.05);
    toy.add(m);
  }

  return {
    group,
    update: (timeMs) => {
      const t = timeMs / 1000;
      // A slow turn and a little bounce, to say "this is for you".
      toy.rotation.y = Math.sin(t * 0.8) * 0.5;
      toy.position.y = 0.64 + Math.abs(Math.sin(t * 2.4)) * 0.08;
      teddy?.update(timeMs, 0, 0, 0, 0, 0);
    },
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      material.dispose();
      teddy?.dispose();
    },
  };
}
