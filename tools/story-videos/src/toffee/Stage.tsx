// Shared lighting, reflections and soft floor shadows for pre-rendered 3D reward art.
import { useThree } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export const Lights: React.FC = () => {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    gl.toneMapping = THREE.NeutralToneMapping;
    gl.toneMappingExposure = 1.0;
    return () => {
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return (
    <>
      <hemisphereLight args={['#FFF8E7', '#C9A27A', 0.9]} />
      <directionalLight position={[4, 6, 5]} intensity={1.6} color="#FFF3DC" />
      <directionalLight position={[-5, 2, -4]} intensity={0.6} color="#CDEBFF" />
    </>
  );
};

// A blurred dark ellipse on the floor under an object: cheap and soft, with no shadow maps.
export const SoftShadow: React.FC<{ position: [number, number, number]; width: number; depth?: number; strength?: number }> = ({
  position,
  width,
  depth = width * 0.4,
  strength = 0.35,
}) => {
  const texture = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d')!;
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, `rgba(90,60,30,${strength})`);
    grad.addColorStop(0.55, `rgba(90,60,30,${strength * 0.45})`);
    grad.addColorStop(1, 'rgba(90,60,30,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, [strength]);
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} scale={[width, depth, 1]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} />
    </mesh>
  );
};
