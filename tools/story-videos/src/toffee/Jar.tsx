// The glass toffee jar: a rounded jar with a wooden lid and a green ribbon, holding `fill` toffees.
import { useMemo } from 'react';
import * as THREE from 'three';
import { Toffee, type ToffeeColour } from './Toffee';

const PROFILE: [number, number][] = [
  [0, 0], [0.75, 0], [0.92, 0.06], [1.0, 0.2], [1.03, 0.5], [1.03, 1.38], [0.99, 1.57], [0.85, 1.7], [0.78, 1.76], [0.82, 1.83], [0.82, 1.9],
];

// Where each toffee sits, in the order they arrive: bottom layer first, front first.
const SPOTS: { p: [number, number, number]; r: [number, number, number] }[] = [
  { p: [-0.3, 0.3, 0.3], r: [0.1, 0.5, 0.12] },
  { p: [0.32, 0.3, 0.26], r: [-0.1, -0.5, -0.1] },
  { p: [-0.26, 0.32, -0.3], r: [0, 1.3, 0.05] },
  { p: [0.3, 0.32, -0.28], r: [0.1, 2.0, 0.1] },
  { p: [0.02, 0.68, 0.32], r: [0.15, 0.15, 0.25] },
  { p: [-0.36, 0.7, -0.1], r: [0, 1.6, -0.22] },
  { p: [0.36, 0.72, -0.08], r: [0, -1.4, 0.22] },
  { p: [-0.16, 1.06, 0.16], r: [0.1, 0.7, -0.3] },
  { p: [0.22, 1.1, -0.14], r: [0, 2.4, 0.3] },
];
const ORDER: ToffeeColour[] = ['strawberry', 'mango', 'mint'];
export const JAR_MAX = SPOTS.length;

export const Jar: React.FC<{ fill: number }> = ({ fill }) => {
  const glass = useMemo(() => new THREE.LatheGeometry(PROFILE.map(([x, y]) => new THREE.Vector2(x, y)), 64), []);
  const back = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#CFEAFB', roughness: 0.05, transparent: true, opacity: 0.32, side: THREE.BackSide, depthWrite: false }),
    [],
  );
  const front = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#F2FAFF', roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.05,
        transparent: true, opacity: 0.24, side: THREE.FrontSide, depthWrite: false,
      }),
    [],
  );
  const gleam = useMemo(() => new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.8, depthWrite: false }), []);
  const rim = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#BFE3F7', roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.7, depthWrite: false }),
    [],
  );
  const wood = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#8F5E36', roughness: 0.55, clearcoat: 0.4, clearcoatRoughness: 0.3 }), []);
  const ribbon = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#55B368', roughness: 0.4, clearcoat: 0.6 }), []);
  const n = Math.max(0, Math.min(JAR_MAX, Math.round(fill)));
  return (
    <group>
      {SPOTS.slice(0, n).map((s, i) => (
        <Toffee key={i} look="toy" colour={ORDER[i % ORDER.length]!} position={s.p} rotation={s.r} scale={0.26} />
      ))}
      <mesh geometry={glass} material={back} renderOrder={1} />
      <mesh geometry={glass} material={front} renderOrder={2} />
      {/* a light blue edge at the base and the lip so the glass reads against any background */}
      <mesh material={rim} position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]} renderOrder={2}>
        <torusGeometry args={[0.95, 0.05, 12, 64]} />
      </mesh>
      <mesh material={rim} position={[0, 1.86, 0]} rotation={[Math.PI / 2, 0, 0]} renderOrder={2}>
        <torusGeometry args={[0.81, 0.045, 12, 64]} />
      </mesh>
      {/* the shine on the glass: a tall soft stripe and a small one beside it */}
      <mesh material={gleam} position={[-0.62, 0.95, 0.8]} rotation={[0, -0.65, 0]} renderOrder={3}>
        <planeGeometry args={[0.13, 1.0]} />
      </mesh>
      <mesh material={gleam} position={[-0.42, 1.28, 0.92]} rotation={[0, -0.45, 0]} renderOrder={3}>
        <planeGeometry args={[0.07, 0.4]} />
      </mesh>
      {/* the ribbon round the neck, with a little bow at the front */}
      <mesh material={ribbon} position={[0, 1.74, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.81, 0.06, 12, 48]} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} material={ribbon} position={[side * 0.16, 1.74, 0.83]} rotation={[0, 0, side * 0.5]} scale={[1.4, 0.8, 0.5]}>
          <sphereGeometry args={[0.12, 20, 14]} />
        </mesh>
      ))}
      {/* the wooden lid with a round knob */}
      <mesh material={wood} position={[0, 2.05, 0]}>
        <cylinderGeometry args={[0.9, 0.92, 0.3, 48]} />
      </mesh>
      <mesh material={wood} position={[0, 2.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.78, 0.07, 12, 48]} />
      </mesh>
      <mesh material={wood} position={[0, 2.21, 0]} scale={[1, 0.55, 1]}>
        <sphereGeometry args={[0.78, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <mesh material={wood} position={[0, 2.55, 0]}>
        <sphereGeometry args={[0.18, 24, 16]} />
      </mesh>
    </group>
  );
};
