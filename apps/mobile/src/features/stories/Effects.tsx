import { Illustration } from '@tinytrails/art';
import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { fonts } from '@/theme/tokens';
import type { SceneEffect } from './staging';

type Spot = { x: number; y: number; size: number; delay: number };

// Where each touch sits on the picture, in % of its width and height, so it matches the art.
const TWINKLES: Spot[] = [
  { x: 12, y: 10, size: 22, delay: 0 },
  { x: 78, y: 6, size: 18, delay: 500 },
  { x: 40, y: 18, size: 14, delay: 900 },
  { x: 88, y: 30, size: 20, delay: 300 },
  { x: 24, y: 34, size: 16, delay: 1200 },
  { x: 62, y: 26, size: 14, delay: 700 },
];
const SPARKS: Spot[] = [
  { x: 20, y: 22, size: 16, delay: 0 },
  { x: 74, y: 18, size: 20, delay: 350 },
  { x: 30, y: 60, size: 14, delay: 700 },
  { x: 70, y: 56, size: 16, delay: 1050 },
  { x: 50, y: 12, size: 12, delay: 500 },
];
const HEARTS: Spot[] = [
  { x: 18, y: 70, size: 30, delay: 0 },
  { x: 72, y: 66, size: 26, delay: 700 },
  { x: 46, y: 74, size: 22, delay: 1400 },
  { x: 84, y: 72, size: 20, delay: 2100 },
];

/** A small loop of `ms`, started after `delay`, for touches that keep moving while a scene shows. */
function useLoop(ms: number, delay: number) {
  const [t] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(t, { toValue: 1, duration: ms, easing: Easing.linear, useNativeDriver: true }),
        Animated.timing(t, { toValue: 0, duration: 0, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [t, ms, delay]);
  return t;
}

function Twinkle({ spot }: { spot: Spot }) {
  const t = useLoop(1600, spot.delay);
  return (
    <Animated.View
      style={[
        styles.at,
        { left: `${spot.x}%`, top: `${spot.y}%` },
        {
          opacity: t.interpolate({ inputRange: [0, 0.3, 0.6, 1], outputRange: [0.2, 1, 1, 0.2] }),
          transform: [
            { scale: t.interpolate({ inputRange: [0, 0.35, 0.7, 1], outputRange: [0.5, 1.15, 0.9, 0.5] }) },
            { rotate: t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '40deg'] }) },
          ],
        },
      ]}
    >
      <Illustration slug="star" size={spot.size} />
    </Animated.View>
  );
}

function Spark({ spot }: { spot: Spot }) {
  const t = useLoop(1300, spot.delay);
  return (
    <Animated.View
      style={[
        styles.spark,
        { left: `${spot.x}%`, top: `${spot.y}%`, width: spot.size, height: spot.size },
        {
          opacity: t.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 0] }),
          transform: [{ rotate: '45deg' }, { scale: t.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0.3, 1.2, 0.3] }) }],
        },
      ]}
    />
  );
}

function Heart({ spot }: { spot: Spot }) {
  const t = useLoop(2800, spot.delay);
  return (
    <Animated.View
      style={[
        styles.at,
        { left: `${spot.x}%`, top: `${spot.y}%` },
        {
          opacity: t.interpolate({ inputRange: [0, 0.15, 0.75, 1], outputRange: [0, 1, 1, 0] }),
          transform: [
            { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, -170] }) },
            { translateX: t.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, 10, 0, -10, 0] }) },
            { scale: t.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0.4, 1, 0.9] }) },
          ],
        },
      ]}
    >
      <Illustration slug="heart" size={spot.size} />
    </Animated.View>
  );
}

/** Three z's drifting up from a sleeper (the lion's head is upper middle in its picture). */
function Zzz() {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <Z key={i} i={i} />
      ))}
    </>
  );
}

function Z({ i }: { i: number }) {
  const t = useLoop(2400, i * 800);
  return (
    <Animated.View
      style={[
        styles.at,
        { left: '58%', top: '36%' },
        {
          opacity: t.interpolate({ inputRange: [0, 0.2, 0.7, 1], outputRange: [0, 1, 1, 0] }),
          transform: [
            { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [0, 46] }) },
            { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, -90] }) },
            { scale: t.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.3] }) },
          ],
        },
      ]}
    >
      <Text style={styles.z}>z</Text>
    </Animated.View>
  );
}

/** Little puffs behind a runner. */
function Dust() {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <Puff key={i} i={i} />
      ))}
    </>
  );
}

function Puff({ i }: { i: number }) {
  const t = useLoop(900, i * 300);
  return (
    <Animated.View
      style={[
        styles.puff,
        { left: '22%', top: '72%' },
        {
          opacity: t.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 0.9, 0] }),
          transform: [
            { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [0, -50] }) },
            { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, -16] }) },
            { scale: t.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1.4] }) },
          ],
        },
      ]}
    />
  );
}

/** The scene's moving touch, laid over the picture. Touches never catch taps. */
export function SceneEffects({ effect }: { effect: SceneEffect | null }) {
  if (!effect) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} testID={`effect-${effect}`}>
      {effect === 'twinkle' ? TWINKLES.map((s, i) => <Twinkle key={i} spot={s} />) : null}
      {effect === 'sparkles' ? SPARKS.map((s, i) => <Spark key={i} spot={s} />) : null}
      {effect === 'hearts' ? HEARTS.map((s, i) => <Heart key={i} spot={s} />) : null}
      {effect === 'zzz' ? <Zzz /> : null}
      {effect === 'dust' ? <Dust /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  at: { position: 'absolute' },
  spark: { position: 'absolute', backgroundColor: '#FFF6C8', borderRadius: 3, borderWidth: 2, borderColor: '#FFC93C' },
  z: { fontFamily: fonts.extrabold, fontSize: 34, color: '#3A4A9E', textShadowColor: '#FFFFFF', textShadowRadius: 6 },
  puff: { position: 'absolute', width: 26, height: 26, borderRadius: 13, backgroundColor: '#FFF6E8' },
});
