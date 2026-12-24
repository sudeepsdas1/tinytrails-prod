// One picture of a story: a scene, the shelf cover, or an answer picture for the end question.
// The sky is painted behind a transparent 3D canvas, so answer pictures come out see-through.
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { AbsoluteFill, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Kit } from '../../../../packages/models/src/kit';
import type { Three } from '../../../../packages/models/src/index';
import { SoftShadow } from '../toffee/Stage';
import { shotFor, type Light } from './scenes';

const T = THREE as unknown as Three;

const StoryLights: React.FC<{ light: Light }> = ({ light }) => {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = light === 'night' ? 0.35 : 1;
    gl.toneMapping = THREE.NeutralToneMapping;
    gl.toneMappingExposure = light === 'night' ? 1.05 : 1.0;
    return () => {
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, light]);
  if (light === 'night')
    return (
      <>
        <hemisphereLight args={['#9FB4FF', '#1E2A55', 1.0]} />
        <directionalLight position={[-4, 6, 4]} intensity={1.1} color="#D2DCFF" />
        <directionalLight position={[4, 3, 6]} intensity={0.7} color="#FFE2A8" />
      </>
    );
  if (light === 'indoor')
    return (
      <>
        <hemisphereLight args={['#FFF4E0', '#C99A6A', 0.9]} />
        <directionalLight position={[3, 6, 6]} intensity={1.5} color="#FFF0D6" />
        <directionalLight position={[-5, 3, 3]} intensity={0.5} color="#FFE3F0" />
      </>
    );
  return (
    <>
      <hemisphereLight args={['#FFF8E7', '#9CC98A', 0.9]} />
      <directionalLight position={[4, 7, 5]} intensity={1.7} color="#FFF3DC" />
      <directionalLight position={[-5, 2, -4]} intensity={0.6} color="#CDEBFF" />
    </>
  );
};

/** Little dots in a night sky, placed the same way every time. */
const SkyStars: React.FC = () => {
  const dots = useMemo(() => {
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    return Array.from({ length: 46 }, () => ({ x: rnd() * 100, y: rnd() * 62, r: 2 + rnd() * 4, a: 0.5 + rnd() * 0.5 }));
  }, []);
  return (
    <AbsoluteFill>
      {dots.map((d, i) => (
        <div
          key={i}
          style={{
            position: 'absolute', left: `${d.x}%`, top: `${d.y}%`, width: d.r * 2, height: d.r * 2, borderRadius: d.r,
            background: `rgba(255, 246, 200, ${d.a})`, boxShadow: `0 0 ${d.r * 3}px rgba(255, 240, 170, ${d.a * 0.8})`,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

const Scene: React.FC<{ story: string; part: string }> = ({ story, part }) => {
  const shot = shotFor(story, part);
  const obj = useMemo(() => shot.build(new Kit(T, 'render')) as unknown as THREE.Object3D, [shot]);
  return (
    <>
      <StoryLights light={shot.light} />
      <primitive object={obj} />
      {(shot.shadows ?? []).map(([x, z, w], i) => (
        <SoftShadow key={i} position={[x, -0.99 + i * 0.002, z]} width={w} depth={w * 0.45} strength={0.3} />
      ))}
    </>
  );
};

export const StoryArt: React.FC<{ story: string; part: string }> = ({ story, part }) => {
  const { width, height } = useVideoConfig();
  const shot = shotFor(story, part);
  const [top, bottom] = shot.sky;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${top}, ${bottom})` }}>
      {shot.skyStars ? <SkyStars /> : null}
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: shot.camera.position, fov: shot.camera.fov }}
        gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }}
        onCreated={({ camera }) => camera.lookAt(...shot.camera.target)}
      >
        <Scene story={story} part={part} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
