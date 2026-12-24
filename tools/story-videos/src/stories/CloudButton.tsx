// The Stories and Rhymes button on the trail: a fluffy cloud carrying an open picture book, with a
// music note bobbing beside it. Rendered once, see-through; the app floats it and adds the glow.
import { ThreeCanvas } from '@remotion/three';
import { useMemo } from 'react';
import { AbsoluteFill, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { Kit } from '../../../../packages/models/src/kit';
import type { Three } from '../../../../packages/models/src/index';
import { Lights } from '../toffee/Stage';
import { heart } from './cast';

const T = THREE as unknown as Three;

function build(k: Kit) {
  const g = k.group();
  // the cloud: big soft puffs, a touch of blue underneath
  const puffs: [number, number, number, number][] = [
    [0, 0.05, 0, 0.78], [-0.82, -0.12, 0.05, 0.58], [0.85, -0.1, 0.05, 0.6], [-0.4, 0.42, -0.05, 0.55], [0.42, 0.4, -0.05, 0.58],
    [-1.3, -0.3, 0.1, 0.4], [1.32, -0.28, 0.1, 0.42], [0, -0.38, 0.2, 0.55],
  ];
  for (const [x, y, z, r] of puffs) k.put(g, k.sphere(r, '#EEF5FF', { gloss: 0.55 }), [x, y, z], [0, 0, 0], [1, 0.9, 0.85]);
  for (const [x, z, r] of [[-0.6, 0.1, 0.5], [0.6, 0.1, 0.5], [0, 0.15, 0.55]] as const) k.put(g, k.sphere(r, '#BCD5F7', { gloss: 0.3 }), [x, -0.55, z], [0, 0, 0], [1.3, 0.5, 0.9]);
  // the open book sitting on the cloud
  const book = k.put(g, k.group(), [-0.1, 0.78, 0.45], [0.85, 0, 0.06], 1.35);
  for (const s of [-1, 1]) {
    k.put(book, k.box(0.78, 0.06, 0.6, 0.03, '#E8505B', { gloss: 0.6 }), [s * 0.38, -0.03, 0], [0, 0, s * -0.16]);
    k.put(book, k.box(0.7, 0.07, 0.54, 0.03, '#FFFDF5', { gloss: 0.2 }), [s * 0.36, 0.03, 0], [0, 0, s * -0.2]);
  }
  // little coloured pictures on the pages (shapes only, no words)
  k.put(book, k.sphere(0.1, '#FFD23F', { gloss: 0.4 }), [-0.36, 0.12, 0], [0, 0, 0], [1, 0.4, 1]);
  k.put(book, k.box(0.18, 0.04, 0.14, 0.02, '#55B368', { gloss: 0.3 }), [0.36, 0.11, 0.05], [0, 0, 0.2]);
  k.put(book, heart(k, 0.16, '#FF6F91'), [0.34, 0.14, -0.13], [-Math.PI / 2, 0, 0.2]);
  // a music note
  const note = k.put(g, k.group(), [1.15, 0.8, 0.3], [0, 0, 0.18], 1.25);
  k.put(note, k.sphere(0.17, '#8E6CEF', { gloss: 0.8 }), [0, 0, 0], [1.25, 0.95, 0.8]);
  k.put(note, k.cyl(0.04, 0.04, 0.62, '#8E6CEF', { gloss: 0.8 }), [0.17, 0.3, 0]);
  k.put(note, k.box(0.26, 0.1, 0.07, 0.03, '#8E6CEF', { gloss: 0.8 }), [0.27, 0.56, 0], [0, 0, -0.5]);
  // sparkles
  for (const [x, y, s] of [[-1.25, 0.55, 0.13], [-0.85, 1.05, 0.09], [1.45, 0.25, 0.1]] as const)
    k.put(g, k.star(s, s * 0.35, s * 0.2, '#FFD23F', { gloss: 1 }), [x, y, 0.4], [0, 0, 0.3]);
  return g;
}

export const CloudButtonArt: React.FC = () => {
  const { width, height } = useVideoConfig();
  const obj = useMemo(() => build(new Kit(T, 'render')) as unknown as THREE.Object3D, []);
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 0.5, 7.0], fov: 30 }} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }} onCreated={({ camera }) => camera.lookAt(0, 0.3, 0)}>
        <Lights />
        <primitive object={obj} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
