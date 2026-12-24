// Gift art from the shared models (packages/models): shelf stills, spins, the gift box states, and a
// contact sheet of all 36 for checking.
import { ThreeCanvas } from '@remotion/three';
import { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { GIFTS, buildGift, buildGiftBox, type Three } from '../../../../packages/models/src/index';

// The models package is typed against the app's three.js (r187); this tool uses r188, the same API.
const T = THREE as unknown as Three;
import { Lights, SoftShadow } from '../toffee/Stage';

const Model: React.FC<{ id: string; turn: number }> = ({ id, turn }) => {
  const obj = useMemo(() => buildGift(T, id, 'render') as unknown as THREE.Object3D, [id]);
  return (
    <group rotation={[0.12, -0.45 + turn, 0]}>
      <primitive object={obj} />
    </group>
  );
};

export const GiftArt: React.FC<{ id: string; shadow: boolean }> = ({ id, shadow }) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const turn = durationInFrames > 1 ? (frame / durationInFrames) * Math.PI * 2 : 0;
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 1.0, 7.6], fov: 28 }} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }} onCreated={({ camera }) => camera.lookAt(0, -0.05, 0)}>
        <Lights />
        <Model id={id} turn={turn} />
        {shadow ? <SoftShadow position={[0, -1.02, 0]} width={2.6} depth={1.2} /> : null}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

export const GiftBoxArt: React.FC<{ golden: boolean; ribbon: number; opened?: boolean }> = ({ golden, ribbon, opened }) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  // a still for each ribbon state (or the box standing open); as an animation, the lid lifts off
  const open = opened ? 1 : durationInFrames > 1 ? Math.min(1, frame / (durationInFrames - 1)) : 0;
  const eased = 1 - (1 - open) * (1 - open);
  const obj = useMemo(() => buildGiftBox(T, { golden, ribbon, open: eased }, 'render') as unknown as THREE.Object3D, [golden, ribbon, eased]);
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 1.9, 7.6], fov: 32 }} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }} onCreated={({ camera }) => camera.lookAt(0, -0.1, 0)}>
        <Lights />
        <group rotation={[0, -0.5, 0]}>
          <primitive object={obj} />
        </group>
        <SoftShadow position={[0, -1.02, 0]} width={3.2} depth={1.6} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

export const GIFT_SHEET = { width: 1500, height: 1500 };

export const GiftSheet: React.FC = () => {
  const cols = 6;
  return (
    <AbsoluteFill style={{ backgroundColor: '#FFF8E7' }}>
      <ThreeCanvas width={GIFT_SHEET.width} height={GIFT_SHEET.height} orthographic camera={{ position: [0, 4, 40], zoom: 80 }} gl={{ antialias: true, preserveDrawingBuffer: true }} onCreated={({ camera }) => camera.lookAt(0, 0, 0)}>
        <Lights />
        {GIFTS.map((g, i) => {
          const x = (i % cols) - (cols - 1) / 2;
          const y = (cols - 1) / 2 - Math.floor(i / cols);
          return (
            <group key={g.id} position={[x * 3, y * 3, 0]}>
              <Model id={g.id} turn={0} />
            </group>
          );
        })}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
