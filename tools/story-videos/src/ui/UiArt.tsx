// Pre-rendered 3D pieces for the app's screens (polish round):
//   PlayButtonArt   the play button: lying down (gumdrop, jelly) or standing up facing the child (front, frontLean)
//   StoryEntryArt   the trail's Stories and Rhymes entry, two options (tree, balloon)
//   BuddyPoseArt    the child's buddy for the day screen (with `head`, just its head): idle, blink, waving frames
//   ToyBlockArt     a blank toy block for letters and numbers in the games, five colours, two styles
//                   (classic: a cream panel on the front; candy: one puffy colour). The app writes the
//                   letter on the front face in its own font; `mask` paints only that face, so the
//                   render script can measure where it is.
// Everything is rendered see-through; shadows, outlines and motion are added by the render script
// and the app.
import { ThreeCanvas } from '@remotion/three';
import { useMemo } from 'react';
import { AbsoluteFill, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Kit } from '../../../../packages/models/src/kit';
import type { Three } from '../../../../packages/models/src/index';
// The app's own buddy figures (the same ones that stand on the trail), built with this tool's three.js.
import { createMascot, isMascotKind } from '../../../../apps/mobile/src/features/trail3d/mascot';
import { setRenderDetail } from '../../../../apps/mobile/src/features/trail3d/models';
import { Lights } from '../toffee/Stage';
import { heart } from '../stories/cast';

const T = THREE as unknown as Three;
type Obj = THREE.Object3D;

/** The trail play button's blues (from packages/art/art/ui/play_blue.svg). */
const BLUE = { face: '#5BC0EB', top: '#79D0F2', side: '#3A9BC9', deep: '#2C7FAD' };

/** A rounded play triangle lying flat (pointing to +x), `size` across, `depth` thick. */
function playTriangle(size: number, depth: number, colour: string, gloss = 0.4): THREE.Mesh {
  const s = new THREE.Shape();
  const r = size / 2;
  const pts = [0, 1, 2].map((i) => {
    const a = (i / 3) * Math.PI * 2;
    return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r);
  });
  // corners rounded with quadratic curves
  const c = 0.22;
  for (let i = 0; i < 3; i++) {
    const p = pts[i]!;
    const prev = pts[(i + 2) % 3]!;
    const next = pts[(i + 1) % 3]!;
    const a = p.clone().lerp(prev, c);
    const b = p.clone().lerp(next, c);
    if (i === 0) s.moveTo(a.x, a.y);
    else s.lineTo(a.x, a.y);
    s.quadraticCurveTo(p.x, p.y, b.x, b.y);
  }
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: depth * 0.6, bevelSize: size * 0.05, bevelSegments: 6, curveSegments: 12 });
  geo.center();
  return new Kit(T, 'render').mesh(geo as never, colour, { gloss }) as unknown as THREE.Mesh;
}

/** A rounded puck (a cylinder whose top and bottom edges are rounded), standing on y = 0. */
function puck(radius: number, height: number, edge: number, colour: string, k: Kit): Obj {
  const pts: THREE.Vector2[] = [new THREE.Vector2(0, 0)];
  const steps = 12;
  for (let i = 0; i <= steps; i++) {
    const a = -Math.PI / 2 + (i / steps) * (Math.PI / 2);
    pts.push(new THREE.Vector2(radius - edge + Math.cos(a) * edge, edge + Math.sin(a) * edge));
  }
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * (Math.PI / 2);
    pts.push(new THREE.Vector2(radius - edge + Math.cos(a) * edge, height - edge + Math.sin(a) * edge));
  }
  pts.push(new THREE.Vector2(0, height));
  return k.mesh(new THREE.LatheGeometry(pts, 96) as never, colour, { gloss: 0.9 }) as unknown as Obj;
}

/**
 * Gumdrop: a thick, soft puck with a darker side, a lighter domed top and a raised white triangle.
 * Jelly: an arcade-style dome of glossy blue sitting in a deeper blue ring.
 */
function buildPlay(style: 'gumdrop' | 'jelly'): Obj {
  const k = new Kit(T, 'render');
  const g = k.group();
  const add = (o: Obj, pos: [number, number, number], rot: [number, number, number] = [0, 0, 0]) => {
    o.position.set(...pos);
    o.rotation.set(...rot);
    g.add(o as never);
  };
  if (style === 'gumdrop') {
    add(puck(1.0, 0.62, 0.26, BLUE.side, k), [0, 0, 0]);
    k.put(g, k.sphere(1, BLUE.face, { gloss: 1 }), [0, 0.6, 0], [0, 0, 0], [0.86, 0.16, 0.86]);
    // soft highlight on the upper left of the top face
    k.put(g, k.sphere(1, '#FFFFFF', { gloss: 0, opacity: 0.35 }), [-0.36, 0.74, -0.32], [0, 0.6, 0], [0.32, 0.03, 0.16]);
    add(playTriangle(1.02, 0.1, '#FFFFFF', 0.6), [0.08, 0.86, 0.12], [-Math.PI / 2 + 0.42, 0, 0]);
  } else {
    add(puck(1.02, 0.34, 0.12, BLUE.deep, k), [0, 0, 0]);
    k.put(g, k.torus(0.9, 0.09, BLUE.side, Math.PI * 2, { gloss: 0.8 }), [0, 0.36, 0], [Math.PI / 2, 0, 0]);
    k.put(g, k.sphere(0.86, BLUE.face, { gloss: 1 }), [0, 0.34, 0], [0, 0, 0], [1, 0.62, 1]);
    k.put(g, k.sphere(1, '#FFFFFF', { gloss: 0, opacity: 0.4 }), [-0.32, 0.8, -0.18], [0.5, 0.6, 0], [0.28, 0.06, 0.15]);
    add(playTriangle(0.9, 0.1, '#FFFFFF', 0.6), [0.07, 0.94, 0.16], [-Math.PI / 2 + 0.42, 0, 0]);
  }
  return g as unknown as Obj;
}

/**
 * The gumdrop standing up and facing the child (polish round 2): the same glossy blue puck and
 * white triangle, turned so its top looks at the camera, leaning back by `lean` radians so a
 * little of the thick blue side shows underneath.
 */
function buildPlayFront(lean: number): Obj {
  const k = new Kit(T, 'render');
  const inner = k.group();
  const add = (o: Obj, pos: [number, number, number], rot: [number, number, number] = [0, 0, 0]) => {
    o.position.set(...pos);
    o.rotation.set(...rot);
    inner.add(o as never);
  };
  add(puck(1.0, 0.62, 0.26, BLUE.side, k), [0, 0, 0]);
  k.put(inner, k.sphere(1, BLUE.face, { gloss: 1 }), [0, 0.6, 0], [0, 0, 0], [0.86, 0.16, 0.86]);
  k.put(inner, k.sphere(1, '#FFFFFF', { gloss: 0, opacity: 0.35 }), [-0.36, 0.74, -0.36], [0, 0.6, 0], [0.32, 0.03, 0.16]);
  // The triangle lies flat on the dome, nudged right so it looks centred (as play signs do).
  add(playTriangle(1.0, 0.1, '#FFFFFF', 0.6), [0.09, 0.8, 0], [-Math.PI / 2, 0, 0]);
  // Centre the puck on the origin, then stand it up: its top (+y) turns to face the camera (+z).
  (inner as unknown as THREE.Object3D).position.y = -0.4;
  const g = new THREE.Group();
  g.add(inner as unknown as THREE.Object3D);
  g.rotation.x = Math.PI / 2 - lean;
  return g;
}

export type PlayStyle = 'gumdrop' | 'jelly' | 'front' | 'frontLean';

export const PlayButtonArt: React.FC<{ style: PlayStyle }> = ({ style }) => {
  const { width, height } = useVideoConfig();
  const front = style === 'front' || style === 'frontLean';
  const obj = useMemo(
    () => (style === 'front' ? buildPlayFront(0.22) : style === 'frontLean' ? buildPlayFront(0.42) : buildPlay(style)),
    [style],
  );
  if (front)
    return (
      <AbsoluteFill>
        <ThreeCanvas width={width} height={height} camera={{ position: [0, 0.35, 6.4], fov: 24 }} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }} onCreated={({ camera }) => camera.lookAt(0, 0, 0)}>
          <Lights />
          <primitive object={obj} />
        </ThreeCanvas>
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 3.4, 5.6], fov: 26 }} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }} onCreated={({ camera }) => camera.lookAt(0, 0.38, 0)}>
        <Lights />
        <primitive object={obj} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

/** A music note: a round head, a stem and a little flag. */
function note(k: Kit, colour: string): Obj {
  const n = k.group();
  k.put(n, k.sphere(0.17, colour, { gloss: 0.8 }), [0, 0, 0], [0, 0, 0], [1.25, 0.95, 0.8]);
  k.put(n, k.cyl(0.04, 0.04, 0.62, colour, { gloss: 0.8 }), [0.17, 0.3, 0]);
  k.put(n, k.box(0.26, 0.1, 0.07, 0.03, colour, { gloss: 0.8 }), [0.27, 0.56, 0], [0, 0, -0.5]);
  return n as unknown as Obj;
}

/** An open picture book (red cover, cream pages with little shapes). */
function book(k: Kit, pages = '#FFFDF5'): Obj {
  const b = k.group();
  for (const s of [-1, 1]) {
    k.put(b, k.box(0.78, 0.06, 0.6, 0.03, '#E8505B', { gloss: 0.6 }), [s * 0.38, -0.03, 0], [0, 0, s * -0.16]);
    k.put(b, k.box(0.7, 0.07, 0.54, 0.03, pages, { gloss: 0.2 }), [s * 0.36, 0.03, 0], [0, 0, s * -0.2]);
  }
  k.put(b, k.sphere(0.1, '#FFD23F', { gloss: 0.4 }), [-0.36, 0.12, 0], [0, 0, 0], [1, 0.4, 1]);
  k.put(b, k.box(0.18, 0.04, 0.14, 0.02, '#55B368', { gloss: 0.3 }), [0.36, 0.11, 0.05], [0, 0, 0.2]);
  k.put(b, heart(k, 0.16, '#FF6F91'), [0.34, 0.14, -0.13], [-Math.PI / 2, 0, 0.2]);
  return b as unknown as Obj;
}

/** A soft glow (unlit, see-through), for the light coming out of the stump. */
function glow(radius: number, colour: string, opacity: number): Obj {
  const m = new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 24), new THREE.MeshBasicMaterial({ color: colour, transparent: true, opacity, depthWrite: false }));
  return m;
}

/** A small owl to sit on top of the stump. */
function owl(k: Kit): Obj {
  const o = k.group();
  const BROWN = '#A9714B';
  k.put(o, k.sphere(0.5, BROWN, { gloss: 0.4 }), [0, 0.5, 0], [0, 0, 0], [1, 1.08, 0.9]);
  k.put(o, k.sphere(0.36, '#FFF1D6', { gloss: 0.2 }), [0, 0.42, 0.24], [0, 0, 0], [1, 1.05, 0.55]);
  for (const s of [-1, 1]) {
    // wings
    k.put(o, k.sphere(0.22, '#8C5A38', { gloss: 0.3 }), [s * 0.46, 0.5, 0], [0, 0, s * 0.3], [0.55, 1.2, 0.9]);
    // eyes: white discs, dark pupils with a shine
    k.put(o, k.sphere(0.17, '#FFFFFF', { gloss: 0.2 }), [s * 0.19, 0.74, 0.36], [0, 0, 0], [1, 1, 0.45]);
    // ear tufts
    k.put(o, k.cone(0.09, 0.24, BROWN, { gloss: 0.3 }), [s * 0.3, 1.02, -0.02], [0, 0, s * -0.4]);
    // feet
    k.put(o, k.sphere(0.08, '#FFC93C', { gloss: 0.5 }), [s * 0.15, 0.04, 0.26], [0, 0, 0], [1.3, 0.6, 1]);
  }
  k.eyes(o, [0, 0.75, 0.43], 0.38, 0.085);
  k.put(o, k.cone(0.07, 0.16, '#FFC93C', { gloss: 0.5 }), [0, 0.6, 0.47], [Math.PI / 2 + 0.5, 0, 0]);
  return o as unknown as Obj;
}

/** Option A: a hollow tree stump with a glowing open book inside, notes floating up, an owl on top. */
function buildStoryTree(): Obj {
  const k = new Kit(T, 'render');
  const g = k.group();
  const BARK = '#8B5A3C';
  const H = 1.25;
  k.put(g, k.cyl(0.8, 0.98, H, BARK, { gloss: 0.25 }), [0, H / 2, 0]);
  // bark ridges
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    if (Math.abs(Math.sin(a)) < 0.5 && Math.cos(a) > 0) continue; // leave the front clear for the hollow
    k.put(g, k.box(0.09, H * 0.9, 0.08, 0.03, '#6E4429', { gloss: 0.2 }), [Math.sin(a) * 0.88, H * 0.47, Math.cos(a) * 0.88], [0.05 * Math.cos(a), a, 0]);
  }
  // roots
  for (const [a, s] of [[0.8, 1], [2.3, 0.9], [3.6, 1.05], [5.2, 0.85]] as const)
    k.put(g, k.sphere(0.34, BARK, { gloss: 0.2 }), [Math.sin(a) * 0.95, 0.1, Math.cos(a) * 0.95], [0, a, 0], [0.9 * s, 0.45, 0.55]);
  // the cut top with its rings
  k.put(g, k.cyl(0.8, 0.8, 0.06, '#E2B98C', { gloss: 0.2 }), [0, H + 0.02, 0]);
  for (const r of [0.55, 0.32]) k.put(g, k.torus(r, 0.025, '#C99A6B', Math.PI * 2, { gloss: 0.1 }), [0, H + 0.06, 0], [Math.PI / 2, 0, 0]);
  // the hollow at the front, dark inside, with the glowing book
  k.put(g, k.sphere(0.5, '#3B2416', { gloss: 0 }), [0, 0.6, 0.82], [0, 0, 0], [0.82, 1, 0.3]);
  k.put(g, k.torus(0.44, 0.07, '#6E4429', Math.PI * 2, { gloss: 0.2 }), [0, 0.6, 0.9], [0, 0, 0], [0.86, 1.08, 1]);
  const light = glow(0.46, '#FFE680', 0.55);
  light.position.set(0, 0.58, 0.88);
  g.add(light as never);
  const b = book(k, '#FFF8DC');
  b.position.set(0, 0.5, 1.0);
  b.rotation.set(0.9, 0, 0);
  b.scale.setScalar(0.62);
  g.add(b as never);
  // music notes floating up on the right
  const n1 = note(k, '#8E6CEF');
  n1.position.set(0.98, 1.55, 0.3);
  n1.rotation.set(0, 0, 0.2);
  n1.scale.setScalar(0.95);
  g.add(n1 as never);
  const n2 = note(k, '#FF6F91');
  n2.position.set(1.25, 0.9, 0.4);
  n2.rotation.set(0, 0, -0.15);
  n2.scale.setScalar(0.7);
  g.add(n2 as never);
  // the owl on top
  const ow = owl(k);
  ow.position.set(-0.12, H + 0.05, 0.05);
  ow.scale.setScalar(0.9);
  g.add(ow as never);
  // a red mushroom and grass at the base
  k.put(g, k.cyl(0.07, 0.09, 0.22, '#FFF6E5', { gloss: 0.2 }), [-0.95, 0.11, 0.55]);
  k.put(g, k.sphereSlice(0.2, '#E8505B', 0, Math.PI * 2, 0, Math.PI / 2, { gloss: 0.6 }), [-0.95, 0.2, 0.55]);
  for (const [x, z] of [[-1.0, 0.6], [-0.9, 0.48]] as const) k.put(g, k.sphere(0.035, '#FFFFFF', { gloss: 0.2 }), [x, 0.33, z + 0.12]);
  for (const [x, z, r] of [[0.7, 0.85, 0.2], [-0.55, 0.9, 0.16], [0.35, 1.0, 0.13]] as const)
    k.put(g, k.sphere(r, '#5DBB63', { gloss: 0.3 }), [x, 0.05, z], [0, 0, 0], [1.3, 0.55, 0.9]);
  return g as unknown as Obj;
}

/** Option B: a bright hot-air balloon tied to a branch, with a book and a note in its basket. */
function buildStoryBalloon(): Obj {
  const k = new Kit(T, 'render');
  const g = k.group();
  const COLS = ['#FF5A5F', '#FFD23F', '#4CC9F0', '#FFD23F'];
  const env = k.group();
  for (let i = 0; i < 8; i++)
    k.put(env, k.sphereSlice(1, COLS[i % COLS.length]!, (i / 8) * Math.PI * 2, Math.PI / 4 + 0.001, 0, Math.PI * 0.78, { gloss: 0.7 }), [0, 0, 0]);
  k.put(env, k.cyl(0.62, 0.3, 0.42, '#FF5A5F', { gloss: 0.6 }), [0, -0.95, 0]);
  k.put(g, env, [0, 1.25, 0], [0, 0.4, 0], [1, 1.12, 1]);
  // ropes to the basket
  for (const [x, z] of [[-0.24, 0.2], [0.24, 0.2], [-0.24, -0.2], [0.24, -0.2]] as const)
    k.put(g, k.tube([[x * 1.3, 0.05, z * 1.3], [x, -0.42, z]], 0.018, '#7A5233'), [0, 0, 0]);
  // the basket, woven
  const basket = k.group();
  k.put(basket, k.box(0.66, 0.44, 0.56, 0.07, '#C68B4E', { gloss: 0.3 }), [0, 0, 0]);
  for (const y of [-0.1, 0.06]) k.put(basket, k.box(0.68, 0.035, 0.58, 0.015, '#9C6634', { gloss: 0.2 }), [0, y, 0]);
  k.put(basket, k.box(0.74, 0.09, 0.64, 0.04, '#8A5A2E', { gloss: 0.3 }), [0, 0.22, 0]);
  const b = book(k);
  b.position.set(-0.08, 0.32, 0.12);
  b.rotation.set(0.7, 0, 0.12);
  b.scale.setScalar(0.48);
  basket.add(b as never);
  const n = note(k, '#8E6CEF');
  n.position.set(0.22, 0.34, 0.06);
  n.scale.setScalar(0.62);
  n.rotation.set(0, 0, -0.15);
  basket.add(n as never);
  k.put(g, basket, [0, -0.66, 0]);
  // the branch on the left with leaves, and the rope tying the basket to it
  k.put(g, k.tube([[-2.2, -0.2, -0.2], [-1.6, -0.35, -0.1], [-1.05, -0.32, 0]], 0.1, '#8B5A3C', { gloss: 0.2 }), [0, 0, 0]);
  for (const [x, y, rz, c] of [[-1.55, -0.12, 0.6, '#55B368'], [-1.25, -0.5, -0.5, '#7BC96F'], [-1.85, -0.5, -0.9, '#7BC96F'], [-1.1, -0.16, 0.9, '#55B368']] as const)
    k.put(g, k.sphere(0.17, c, { gloss: 0.4 }), [x, y, 0.08], [0, 0, rz], [1.6, 0.7, 0.4]);
  k.put(g, k.tube([[-1.1, -0.36, 0.05], [-0.75, -0.62, 0.15], [-0.34, -0.64, 0.2]], 0.022, '#F3E3C3'), [0, 0, 0]);
  return g as unknown as Obj;
}

export const StoryEntryArt: React.FC<{ kind: 'tree' | 'balloon' }> = ({ kind }) => {
  const { width, height } = useVideoConfig();
  const obj = useMemo(() => (kind === 'tree' ? buildStoryTree() : buildStoryBalloon()), [kind]);
  const look: [number, number, number] = kind === 'tree' ? [0, 0.95, 0] : [-0.25, 0.4, 0];
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} camera={{ position: [look[0] + 0.6, look[1] + 1.3, 8.2], fov: 30 }} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }} onCreated={({ camera }) => camera.lookAt(...look)}>
        <Lights />
        <group rotation={[0, kind === 'tree' ? -0.25 : 0, 0]}>
          <primitive object={obj} />
        </group>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

export type BuddyPose = 'idle' | 'blink' | 'waveA' | 'waveB';

/** Arm angles for each pose (left arm waves; the figure's left is the picture's right). */
const ARMS: Record<BuddyPose, [number, number]> = {
  idle: [0.5, -0.5],
  blink: [0.5, -0.5],
  waveA: [2.15, -0.5],
  waveB: [2.65, -0.5],
};

let detailed = false;

export const BuddyPoseArt: React.FC<{ kind: string; pose: BuddyPose; head?: boolean }> = ({ kind, pose, head = false }) => {
  const { width, height } = useVideoConfig();
  const obj = useMemo(() => {
    if (!detailed) {
      setRenderDetail();
      detailed = true;
    }
    const m = createMascot(isMascotKind(kind) ? kind : 'bunny', { wave: false, blink: pose === 'blink', headOnly: head });
    m.update(0, 0, 0, 0, 0, 0);
    m.setArms(...ARMS[pose]);
    // Richer material than the phone's: a soft sheen like the other pre-rendered toys.
    m.group.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const old = mesh.material as THREE.Material & { vertexColors?: boolean; transparent?: boolean };
      if (old.transparent) {
        mesh.visible = false; // its flat shadow disc; the app draws a soft one
        return;
      }
      mesh.material = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.4 });
    });
    return m.group as unknown as Obj;
  }, [kind, pose, head]);
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} camera={{ position: head ? [0, 1.1, 6.4] : [0, 1.25, 6.4], fov: 24 }} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }} onCreated={({ camera }) => camera.lookAt(0, head ? 0.9 : 1.0, 0)}>
        <Lights />
        <group rotation={head ? [0.14, -0.18, 0] : [0.2, -0.2, 0]}>
          <primitive object={obj} />
        </group>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

/** The toy blocks' colours: the body, its darker side (for the letter's shadow in the app) and the panel. */
export const BLOCK_TONES = {
  coral: { body: '#FF8A7A', panel: '#FFF7EA' },
  sky: { body: '#5BC0EB', panel: '#FFF7EA' },
  sun: { body: '#FFC93C', panel: '#FFF7EA' },
  mint: { body: '#7BD389', panel: '#FFF7EA' },
  plum: { body: '#B48CF0', panel: '#FFF7EA' },
} as const;
export type BlockTone = keyof typeof BLOCK_TONES;
export type BlockStyle = 'classic' | 'candy';

function buildBlock(tone: BlockTone, style: BlockStyle, mask: boolean): Obj {
  const k = new Kit(T, 'render');
  const g = k.group();
  const c = BLOCK_TONES[tone];
  const size = 1.6;
  const radius = style === 'classic' ? 0.2 : 0.4;
  const body = new THREE.Mesh(
    new RoundedBoxGeometry(size, size * 0.94, size, 8, radius),
    mask ? new THREE.MeshBasicMaterial({ color: '#000000' }) : (k.mat(c.body, { gloss: style === 'candy' ? 1 : 0.7 }) as never),
  );
  g.add(body as never);
  // the front panel (classic) or just the front face's area (candy, mask only)
  const panelW = size * (style === 'classic' ? 0.76 : 0.72);
  const panelH = size * 0.94 * (style === 'classic' ? 0.76 : 0.72);
  if (style === 'classic' || mask) {
    const panel = new THREE.Mesh(
      new RoundedBoxGeometry(panelW, panelH, 0.08, 6, 0.035),
      mask ? new THREE.MeshBasicMaterial({ color: '#FF00FF' }) : (k.mat(c.panel, { gloss: 0.5 }) as never),
    );
    panel.position.set(0, 0, size / 2 + (style === 'classic' ? 0.0 : 0.05));
    g.add(panel as never);
  }
  if (style === 'candy' && !mask) {
    // a soft shine on the upper left of the front
    k.put(g, k.sphere(1, '#FFFFFF', { gloss: 0, opacity: 0.32 }), [-0.42, 0.5, size / 2 + 0.02], [0, 0, 0.5], [0.26, 0.07, 0.02]);
  }
  return g as unknown as Obj;
}

export const ToyBlockArt: React.FC<{ tone: BlockTone; style: BlockStyle; mask?: boolean }> = ({ tone, style, mask = false }) => {
  const { width, height } = useVideoConfig();
  const obj = useMemo(() => buildBlock(tone, style, mask), [tone, style, mask]);
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 2.9, 6.9], fov: 22 }} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }} onCreated={({ camera }) => camera.lookAt(0, 0, 0)}>
        {mask ? null : <Lights />}
        <primitive object={obj} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
