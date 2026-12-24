// Timing test at story-video size: a toffee spinning and bobbing for 2 seconds.
import { ThreeCanvas } from '@remotion/three';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Lights, SoftShadow } from './Stage';
import { Toffee, type ToffeeLook } from './Toffee';

export const SpinTest: React.FC<{ look: ToffeeLook }> = ({ look }) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const t = frame / durationInFrames;
  const bob = Math.sin(t * Math.PI * 2) * 0.25;
  return (
    <AbsoluteFill style={{ backgroundColor: '#FFF8E7' }}>
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 0.8, 10], fov: 30 }}>
        <Lights />
        <Toffee look={look} colour="strawberry" position={[0, 0.4 + bob, 0]} rotation={[0.2, t * Math.PI * 2, -0.15]} scale={1.1} />
        <SoftShadow position={[0, -1.3, 0]} width={3.6 - bob} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
