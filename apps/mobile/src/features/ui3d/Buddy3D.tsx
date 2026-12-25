import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { BUDDY_ART, PLAY_ART, type BuddyPose } from './art.generated';

const POSES: BuddyPose[] = ['idle', 'blink', 'waveA', 'waveB'];
const FRAME = { idle: 0, blink: 1, waveA: 2, waveB: 3 } as const;
/** One step of the hello wave, and the gap between blinks. */
const WAVE_STEP_MS = 170;
const BLINK_EVERY_MS = 3600;
const BLINK_MS = 140;
const BOUNCE_MS = 1800;

const show = (v: Animated.Value, frame: number, delay = 0) =>
  Animated.sequence([Animated.delay(delay), Animated.timing(v, { toValue: frame, duration: 0, useNativeDriver: true })]);

/**
 * The child's buddy in 3D (pre-rendered from the same figure that stands on the trail), standing on
 * a soft shadow. It waves hello when the screen opens, then breathes with a small bounce and
 * blinks now and then. The four pictures sit on top of each other and only one shows at a time;
 * every change runs on the native driver, so nothing is redrawn by JavaScript.
 */
export function Buddy3D({ buddy, size = 150, wave = true }: { buddy: string; size?: number; wave?: boolean }) {
  const art = BUDDY_ART[buddy] ?? BUDDY_ART.bunny!;
  const [frame] = useState(() => new Animated.Value(0));
  const [bounce] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const hello = wave
      ? Animated.sequence([
          show(frame, FRAME.waveA, 250),
          show(frame, FRAME.waveB, WAVE_STEP_MS),
          show(frame, FRAME.waveA, WAVE_STEP_MS),
          show(frame, FRAME.waveB, WAVE_STEP_MS),
          show(frame, FRAME.waveA, WAVE_STEP_MS),
          show(frame, FRAME.idle, WAVE_STEP_MS),
        ])
      : show(frame, FRAME.idle);
    const blinking = Animated.loop(Animated.sequence([show(frame, FRAME.blink, BLINK_EVERY_MS), show(frame, FRAME.idle, BLINK_MS)]));
    const run = Animated.sequence([hello, blinking]);
    const bob = Animated.loop(
      Animated.sequence([
        Animated.timing(bounce, { toValue: 1, duration: BOUNCE_MS / 2, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(bounce, { toValue: 0, duration: BOUNCE_MS / 2, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    run.start();
    bob.start();
    return () => {
      run.stop();
      bob.stop();
    };
  }, [frame, bounce, wave]);

  const shadowW = size * 0.62;
  return (
    <View style={{ width: size, height: size + 8 }} accessible accessibilityRole="image" accessibilityLabel={`Your buddy, the ${buddy}`}>
      <Animated.Image
        source={PLAY_ART.shadow}
        resizeMode="stretch"
        style={[
          styles.abs,
          {
            left: (size - shadowW) / 2,
            top: size - shadowW * 0.12,
            width: shadowW,
            height: shadowW * 0.25,
            transform: [{ scale: bounce.interpolate({ inputRange: [0, 1], outputRange: [1, 0.9] }) }],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.abs,
          {
            width: size,
            height: size,
            transformOrigin: '50% 100%',
            transform: [
              { translateY: bounce.interpolate({ inputRange: [0, 1], outputRange: [0, -5] }) },
              { scaleY: bounce.interpolate({ inputRange: [0, 0.15, 1], outputRange: [1, 0.98, 1.015] }) },
            ],
          },
        ]}
      >
        {POSES.map((pose, k) => (
          <Animated.Image
            key={pose}
            source={art[pose]}
            style={[
              styles.abs,
              { width: size, height: size, opacity: frame.interpolate({ inputRange: [k - 1, k, k + 1], outputRange: [0, 1, 0], extrapolate: 'clamp' }) },
            ]}
          />
        ))}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  abs: { position: 'absolute', left: 0, top: 0 },
});
