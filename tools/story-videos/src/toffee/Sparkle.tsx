// A puffy golden star for the golden toffee's sparkle trail (one small picture, reused by every sparkle).
import { ThreeCanvas } from '@remotion/three';
import { useMemo } from 'react';
import { AbsoluteFill, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { Lights } from './Stage';

function starShape(points: number, outer: number, inner: number): THREE.Shape {
  const s = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / (points * 2)) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  return s;
}

export const SparkleArt: React.FC = () => {
  const { width, height } = useVideoConfig();
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(starShape(5, 1, 0.5), {
      depth: 0.2, bevelEnabled: true, bevelThickness: 0.28, bevelSize: 0.22, bevelSegments: 8, curveSegments: 4,
    });
    g.center();
    return g;
  }, []);
  const mat = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#FFD23F', metalness: 0.55, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.15 }),
    [],
  );
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 0, 6], fov: 30 }} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }}>
        <Lights />
        <mesh geometry={geo} material={mat} rotation={[0.25, -0.3, 0.1]} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
