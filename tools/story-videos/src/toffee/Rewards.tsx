// Pre-rendered reward art for the app: toffee stills and spins, and the jar at each fill level.
// Backgrounds are transparent; the render script turns frames into WebP stills and animated WebP.
import { ThreeCanvas } from '@remotion/three';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Jar } from './Jar';
import { Lights, SoftShadow } from './Stage';
import { Toffee, type ToffeeColour } from './Toffee';

export type ToffeeArtProps = { colour: ToffeeColour; shadow: boolean };

export const ToffeeArt: React.FC<ToffeeArtProps> = ({ colour, shadow }) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const spinning = durationInFrames > 1;
  const turn = spinning ? (frame / durationInFrames) * Math.PI * 2 : 0.35;
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 0.9, 12], fov: 28 }} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }}>
        <Lights />
        {/* turning about a tilted axis reads as a lively spin rather than a flat flip */}
        <group rotation={[0.25, 0, -0.18]} position={[0, shadow ? 0.25 : 0, 0]}>
          <group rotation={[0, turn, 0]}>
            <Toffee look="toy" colour={colour} scale={1.02} />
          </group>
        </group>
        {shadow ? <SoftShadow position={[0, -1.15, 0]} width={3.4} /> : null}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

export const JarArt: React.FC<{ fill: number }> = ({ fill }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 1.9, 7.3], fov: 27 }} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }} onCreated={({ camera }) => camera.lookAt(0, 1.22, 0)}>
        <Lights />
        <group position={[0, -0.05, 0]}>
          <Jar fill={fill} />
        </group>
        <SoftShadow position={[0, -0.06, 0]} width={2.9} depth={1.3} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
