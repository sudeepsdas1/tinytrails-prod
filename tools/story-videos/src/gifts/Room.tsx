// The Memories treehouse room: a wooden wall that tiles, the top of the room (a round window with
// leaves, and bunting), a wooden shelf plank, and the trophy cups.
import { ThreeCanvas } from '@remotion/three';
import { useMemo } from 'react';
import { AbsoluteFill, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { buildTrophy, type Three, type TrophyEmblem } from '../../../../packages/models/src/index';
import { Lights, SoftShadow } from '../toffee/Stage';

const T = THREE as unknown as Three;
const PLANKS = ['#D9A877', '#CF9C69', '#DDAE7E', '#D4A271', '#DBAB7A'];

/** Vertical planks across `width` world units, `height` tall (repeats seamlessly side to side). */
const Planks: React.FC<{ width: number; height: number; z?: number }> = ({ width, height, z = -1 }) => {
  const w = width / PLANKS.length;
  const mats = useMemo(() => PLANKS.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 })), []);
  const knot = useMemo(() => new THREE.MeshStandardMaterial({ color: '#B98556', roughness: 0.9 }), []);
  return (
    <group position={[0, 0, z]}>
      <mesh position={[0, 0, -0.2]}>
        <planeGeometry args={[width * 1.2, height * 1.2]} />
        <meshBasicMaterial color="#9C6B40" />
      </mesh>
      {PLANKS.map((_, i) => (
        <group key={i} position={[-width / 2 + w * (i + 0.5), 0, 0]}>
          <mesh material={mats[i]}>
            <boxGeometry args={[w * 0.94, height * 1.3, 0.12]} />
          </mesh>
          {[0.2, -0.3].map((y, j) => (
            <mesh key={j} material={knot} position={[(j ? -1 : 1) * w * 0.18, y * height + i * 0.3 - 0.6, 0.065]} scale={[1, 0.6, 0.1]}>
              <sphereGeometry args={[w * 0.06, 12, 8]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};

const ortho = (width: number, height: number, units: number) => ({
  left: -units / 2,
  right: units / 2,
  top: (units * height) / width / 2,
  bottom: -(units * height) / width / 2,
  near: 0.1,
  far: 100,
  position: [0, 0, 20] as [number, number, number],
});

export const WallTile: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} orthographic camera={ortho(width, height, 6)} gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <Lights />
        <Planks width={6} height={6} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

export const RoomTop: React.FC = () => {
  const { width, height } = useVideoConfig();
  const units = 12;
  const top = (units * height) / width / 2;
  const leaves = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        x: Math.cos(i * 2.4) * (0.3 + (i % 5) * 0.3),
        y: Math.sin(i * 1.7) * (0.3 + (i % 4) * 0.3) - 0.4,
        r: 0.3 + (i % 3) * 0.1,
        c: ['#55B368', '#7BD389', '#3A9A5B'][i % 3]!,
      })).filter((l) => Math.hypot(l.x, l.y) + l.r < 1.85),
    [],
  );
  const flags = ['#E8505B', '#FFCB2E', '#5BC0EB', '#55B368', '#B57EDC', '#FF9F1C'];
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} orthographic camera={ortho(width, height, units)} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}>
        <Lights />
        {/* the round window: sky, leaves outside, a wooden frame and cross bars */}
        <group position={[0, top - 2.6, -1]}>
          <mesh position={[0, 0, -0.3]}>
            <circleGeometry args={[1.9, 64]} />
            <meshBasicMaterial color="#BFE6F7" />
          </mesh>
          {leaves.map((l, i) => (
            <mesh key={i} position={[l.x, l.y, -0.2]} scale={[1, 0.8, 0.3]}>
              <sphereGeometry args={[l.r, 16, 12]} />
              <meshStandardMaterial color={l.c} roughness={0.7} />
            </mesh>
          ))}
          <mesh>
            <torusGeometry args={[1.95, 0.22, 16, 64]} />
            <meshPhysicalMaterial color="#8F5E36" roughness={0.5} clearcoat={0.4} />
          </mesh>
          <mesh>
            <boxGeometry args={[3.9, 0.14, 0.12]} />
            <meshPhysicalMaterial color="#8F5E36" roughness={0.5} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.14, 3.9, 0.12]} />
            <meshPhysicalMaterial color="#8F5E36" roughness={0.5} />
          </mesh>
        </group>
        {/* bunting across the top */}
        <group position={[0, top - 0.5, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.03, 0.03, 13, 8]} />
            <meshStandardMaterial color="#FFF8E7" />
          </mesh>
          {Array.from({ length: 13 }, (_, i) => (
            <mesh key={i} position={[-6 + i, -0.38 - Math.sin((i / 12) * Math.PI) * 0.25, 0]} rotation={[0, 0, Math.PI]} scale={[1, 1, 0.25]}>
              <coneGeometry args={[0.32, 0.7, 3]} />
              <meshPhysicalMaterial color={flags[i % flags.length]} roughness={0.5} clearcoat={0.4} />
            </mesh>
          ))}
        </group>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

export const ShelfPlank: React.FC = () => {
  const { width, height } = useVideoConfig();
  const units = 12;
  const shadow = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 64;
    const g = c.getContext('2d')!;
    const grad = g.createLinearGradient(0, 0, 0, 64);
    grad.addColorStop(0, 'rgba(80,50,25,0.28)');
    grad.addColorStop(1, 'rgba(80,50,25,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 64);
    return new THREE.CanvasTexture(c);
  }, []);
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} orthographic camera={{ ...ortho(width, height, units), position: [0, 1.2, 20] }} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }} onCreated={({ camera }) => camera.lookAt(0, 0, 0)}>
        <Lights />
        <mesh position={[0, -0.42, -0.5]}>
          <planeGeometry args={[11.2, 0.6]} />
          <meshBasicMaterial map={shadow} transparent depthWrite={false} />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[11.6, 0.28, 1.2]} />
          <meshPhysicalMaterial color="#A9733F" roughness={0.55} clearcoat={0.35} />
        </mesh>
        <mesh position={[0, 0.1, 0.61]}>
          <boxGeometry args={[11.6, 0.06, 0.02]} />
          <meshBasicMaterial color="#C98B5A" />
        </mesh>
        {[-4.6, 4.6].map((x) => (
          <mesh key={x} position={[x, -0.36, -0.1]} rotation={[Math.PI / 2, Math.PI / 2, 0]} scale={[1, 1, 0.7]}>
            <cylinderGeometry args={[0.42, 0.42, 0.16, 3]} />
            <meshPhysicalMaterial color="#8F5E36" roughness={0.6} />
          </mesh>
        ))}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

const TrophyModel: React.FC<{ emblem: TrophyEmblem }> = ({ emblem }) => {
  const obj = useMemo(() => buildTrophy(T, emblem, 'render') as unknown as THREE.Object3D, [emblem]);
  return (
    <group rotation={[0.1, -0.3, 0]}>
      <primitive object={obj} />
    </group>
  );
};

export const TrophyArt: React.FC<{ emblem: TrophyEmblem; shadow: boolean }> = ({ emblem, shadow }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 0.8, 7.6], fov: 28 }} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }} onCreated={({ camera }) => camera.lookAt(0, -0.05, 0)}>
        <Lights />
        <TrophyModel emblem={emblem} />
        {shadow ? <SoftShadow position={[0, -1.02, 0]} width={2.2} depth={1} /> : null}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
