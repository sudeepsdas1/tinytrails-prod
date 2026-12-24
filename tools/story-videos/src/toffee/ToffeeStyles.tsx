// Style comparison sheet: the three everyday colours and the big golden end-of-day toffee.
import { ThreeCanvas } from '@remotion/three';
import { AbsoluteFill } from 'remotion';
import { Lights, SoftShadow } from './Stage';
import { Toffee, type ToffeeLook } from './Toffee';

export const SHEET = { width: 1400, height: 460 };

export const ToffeeStyleSheet: React.FC<{ look: ToffeeLook }> = ({ look }) => {
  const floor = -1.15;
  const items = [
    { colour: 'strawberry', x: -6.6, s: 0.68, ry: 0.35 },
    { colour: 'mango', x: -2.9, s: 0.68, ry: -0.25 },
    { colour: 'mint', x: 0.8, s: 0.68, ry: 0.2 },
    { colour: 'gold', x: 5.6, s: 1.0, ry: -0.3 },
  ] as const;
  return (
    <AbsoluteFill style={{ backgroundColor: '#FFF8E7' }}>
      <ThreeCanvas
        width={SHEET.width}
        height={SHEET.height}
        camera={{ position: [0, 1.3, 11], fov: 32 }}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
        onCreated={({ camera }) => camera.lookAt(0, -0.2, 0)}
      >
        <Lights />
        {items.map((it) => {
          const lift = floor + 1.05 * it.s;
          return (
            <group key={it.colour}>
              <Toffee look={look} colour={it.colour} position={[it.x, lift, 0]} rotation={[0.18, it.ry, -0.12]} scale={it.s} />
              <SoftShadow position={[it.x, floor - 0.02, 0]} width={3.2 * it.s} />
            </group>
          );
        })}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
