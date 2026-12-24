// A wrapped toffee: a rounded sweet with pleated, twisted wrapper ends.
// Looks: 'glossy' (shiny sweet-shop candy) and 'soft' (a matte toy with a face) were the two style options;
// 'toy' is the chosen one: the soft rounded shape with a gentle gloss and no face (faces are unreadable at toffee size).
import { useMemo } from 'react';
import * as THREE from 'three';

export type ToffeeLook = 'glossy' | 'soft' | 'toy';

export const TOFFEE_COLOURS = {
  strawberry: '#F2648E',
  mango: '#FFCB2E',
  mint: '#5CCF9E',
  gold: '#FFD23F',
} as const;
export type ToffeeColour = keyof typeof TOFFEE_COLOURS;

type Props = {
  look: ToffeeLook;
  colour: ToffeeColour;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
};

// A wrapper end: a short flared tube whose radius ripples into pleats and twists along its length.
function wrapperGeometry(length: number, neck: number, flare: number, pleats: number, twist: number): THREE.BufferGeometry {
  const radial = pleats * 8;
  const rows = 14;
  const geo = new THREE.CylinderGeometry(1, 1, length, radial, rows, true);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const t = (v.y + length / 2) / length; // 0 at the neck, 1 at the open end
    const angle = Math.atan2(v.z, v.x) + twist * (1 - t) * (1 - t);
    const base = neck + (flare - neck) * Math.pow(t, 0.7);
    const ripple = 1 + 0.13 * Math.sin(angle * pleats) * Math.min(1, t * 2.2);
    const r = base * ripple;
    pos.setXYZ(i, Math.cos(angle) * r, v.y, Math.sin(angle) * r);
  }
  geo.computeVertexNormals();
  return geo;
}

function useMaterials(look: ToffeeLook, colour: ToffeeColour) {
  return useMemo(() => {
    const base = new THREE.Color(TOFFEE_COLOURS[colour]);
    const gold = colour === 'gold';
    if (look === 'glossy') {
      const body = new THREE.MeshPhysicalMaterial({
        color: base,
        roughness: gold ? 0.22 : 0.18,
        metalness: gold ? 0.75 : 0.05,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        sheen: 0.3,
      });
      const end = new THREE.MeshPhysicalMaterial({
        color: base.clone().lerp(new THREE.Color('#FFFFFF'), 0.12),
        roughness: 0.25,
        metalness: gold ? 0.8 : 0.2,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
        side: THREE.DoubleSide,
      });
      const stripe = new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.2, clearcoat: 1 });
      return { body, end, stripe };
    }
    if (look === 'toy') {
      const body = new THREE.MeshPhysicalMaterial({
        color: base,
        roughness: gold ? 0.24 : 0.36,
        metalness: gold ? 0.75 : 0,
        clearcoat: gold ? 1 : 0.65,
        clearcoatRoughness: 0.25,
      });
      const end = new THREE.MeshPhysicalMaterial({
        color: base.clone().lerp(new THREE.Color('#FFFFFF'), 0.2),
        roughness: 0.42,
        metalness: gold ? 0.65 : 0,
        clearcoat: 0.4,
        clearcoatRoughness: 0.35,
        side: THREE.DoubleSide,
      });
      return { body, end, stripe: end };
    }
    const body = new THREE.MeshStandardMaterial({
      color: base,
      roughness: gold ? 0.3 : 0.55,
      metalness: gold ? 0.7 : 0,
    });
    const end = new THREE.MeshStandardMaterial({
      color: base.clone().lerp(new THREE.Color('#FFFFFF'), 0.18),
      roughness: 0.6,
      metalness: gold ? 0.6 : 0,
      side: THREE.DoubleSide,
    });
    const stripe = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.5 });
    return { body, end, stripe };
  }, [look, colour]);
}

export const Toffee: React.FC<Props> = ({ look, colour, position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }) => {
  const m = useMaterials(look, colour);
  const soft = look !== 'glossy';
  // The soft toy is chunkier: rounder body, shorter fatter ends.
  const bodyScale: [number, number, number] = soft ? [1.25, 1, 1] : [1.5, 0.92, 0.92];
  const endGeo = useMemo(
    () => (soft ? wrapperGeometry(0.7, 0.22, 0.62, 6, 1.4) : wrapperGeometry(0.9, 0.16, 0.6, 8, 2.2)),
    [soft],
  );
  const reach = bodyScale[0] * 0.96;
  const endLen = soft ? 0.7 : 0.9;
  const neckRadius = soft ? 0.24 : 0.18;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh scale={bodyScale} material={m.body}>
        <sphereGeometry args={[1, 64, 48]} />
      </mesh>
      {/* A band around the middle: two white stripes on the glossy sweet, a wider soft band on the toy. */}
      {soft ? null : (
        <>
          {[-0.5, 0.5].map((x) => (
            <mesh key={x} rotation={[0, Math.PI / 2, 0]} position={[x, 0, 0]} material={m.stripe}>
              <torusGeometry args={[0.92 * Math.sqrt(1 - (x / 1.5) ** 2), 0.05, 16, 64]} />
            </mesh>
          ))}
        </>
      )}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * reach, 0, 0]} rotation={[0, 0, side * -Math.PI / 2]}>
          {/* the twisted neck */}
          <mesh material={m.end}>
            <torusGeometry args={[neckRadius, neckRadius * 0.45, 12, 32]} />
          </mesh>
          <mesh position={[0, endLen / 2 + 0.05, 0]} geometry={endGeo} material={m.end} />
        </group>
      ))}
      {look === 'soft' ? <Face /> : null}
    </group>
  );
};

// A small happy face for the soft toy look: two eyes with a shine, a smile and rosy cheeks.
const Face: React.FC = () => {
  const ink = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2B2D42', roughness: 0.4 }), []);
  const white = useMemo(() => new THREE.MeshBasicMaterial({ color: '#FFFFFF' }), []);
  const cheek = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#FF9DB5', transparent: true, opacity: 0.75 }),
    [],
  );
  const smile = useMemo(() => {
    const curve = new THREE.EllipseCurve(0, 0, 0.16, 0.12, Math.PI * 1.15, Math.PI * 1.85, false, 0);
    const pts = curve.getPoints(24).map((p) => new THREE.Vector3(p.x, p.y, 0));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.025, 8, false);
  }, []);
  return (
    <group position={[0, 0.05, 0.97]}>
      {[-0.3, 0.3].map((x) => (
        <group key={x} position={[x, 0.12, 0]}>
          <mesh material={ink} scale={[1, 1.25, 0.6]}>
            <sphereGeometry args={[0.085, 24, 16]} />
          </mesh>
          <mesh material={white} position={[0.025, 0.04, 0.05]}>
            <sphereGeometry args={[0.025, 12, 8]} />
          </mesh>
        </group>
      ))}
      <mesh geometry={smile} material={ink} position={[0, 0.02, 0.02]} />
      {[-0.5, 0.5].map((x) => (
        <mesh key={x} material={cheek} position={[x, -0.08, -0.08]} rotation={[0, x * 1.1, 0]} scale={[1, 0.75, 0.25]}>
          <sphereGeometry args={[0.11, 24, 16]} />
        </mesh>
      ))}
    </group>
  );
};
