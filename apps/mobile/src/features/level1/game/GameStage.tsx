import { Illustration } from '@tinytrails/art';
import { Image } from 'expo-image';
import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, StyleSheet, View, useWindowDimensions } from 'react-native';
import { colors, radius, spacing } from '@/theme/tokens';
import { STAGE_ART, STAGE_RATIO } from './art';

/** A butterfly that drifts across the meadow now and then, flapping. */
function Butterfly({ width, bottom }: { width: number; bottom: number }) {
  const [t] = useState(() => new Animated.Value(0));
  const [flap] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const trip = Animated.loop(
      Animated.sequence([
        Animated.delay(3500),
        Animated.timing(t, { toValue: 1, duration: 9000, easing: Easing.linear, useNativeDriver: true }),
        Animated.timing(t, { toValue: 0, duration: 0, useNativeDriver: true }),
        Animated.delay(8000),
      ]),
    );
    const wings = Animated.loop(
      Animated.sequence([
        Animated.timing(flap, { toValue: 1, duration: 170, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(flap, { toValue: 0, duration: 170, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    );
    trip.start();
    wings.start();
    return () => {
      trip.stop();
      wings.stop();
    };
  }, [t, flap]);
  const size = 40;
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.butterfly,
        {
          bottom,
          opacity: t.interpolate({ inputRange: [0, 0.02, 0.98, 1], outputRange: [0, 1, 1, 0] }),
          transform: [
            { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [-size, width + size] }) },
            { translateY: t.interpolate({ inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1], outputRange: [0, -34, -8, -42, -14, -30] }) },
            { rotate: t.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: ['8deg', '-6deg', '10deg', '-4deg', '6deg'] }) },
            { scaleX: flap.interpolate({ inputRange: [0, 1], outputRange: [1, 0.45] }) },
          ],
        },
      ]}
    >
      <Illustration slug="butterfly" size={size} />
    </Animated.View>
  );
}

/**
 * The front grass, swaying from its roots in a gust of breeze every few seconds. Still in between:
 * a screen where nothing moves costs nothing to draw, which matters on slow phones.
 */
function FrontGrass({ width }: { width: number }) {
  const [sway] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const ease = Easing.inOut(Easing.sin);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(6500),
        Animated.timing(sway, { toValue: 1, duration: 1100, easing: ease, useNativeDriver: true }),
        Animated.timing(sway, { toValue: -0.6, duration: 1100, easing: ease, useNativeDriver: true }),
        Animated.timing(sway, { toValue: 0.25, duration: 900, easing: ease, useNativeDriver: true }),
        Animated.timing(sway, { toValue: 0, duration: 800, easing: ease, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [sway]);
  const height = width * STAGE_RATIO.front;
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.front,
        {
          height,
          transformOrigin: '50% 100%',
          transform: [{ skewX: sway.interpolate({ inputRange: [-1, 1], outputRange: ['-3deg', '3deg'] }) }],
        },
      ]}
    >
      <Image source={STAGE_ART.front} style={StyleSheet.absoluteFill} contentFit="fill" />
    </Animated.View>
  );
}

/**
 * The forest around every game: the sky with far trees at the top, bushes and a flowery meadow at
 * the bottom with the front grass swaying in the breeze, and a butterfly passing now and then.
 * Behind the board (the middle) it is the screen's plain colour (STAGE_MID): pictures there would be
 * hidden yet still cost drawing time on every animated frame. Touches go through.
 */
export function StageBackdrop() {
  const { width } = useWindowDimensions();
  return (
    // The screen behind is already painted STAGE_MID (Screen's background), so no second fill here.
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Image source={STAGE_ART.top} style={[styles.strip, { top: 0, height: width * STAGE_RATIO.top }]} contentFit="fill" />
      <Image source={STAGE_ART.bottom} style={[styles.strip, { bottom: 0, height: width * STAGE_RATIO.bottom }]} contentFit="fill" />
      <FrontGrass width={width} />
      <Butterfly width={width} bottom={width * STAGE_RATIO.front * 0.7} />
    </View>
  );
}

/**
 * The play area: a cream board in a wooden frame, deeper along the bottom edge, standing on the
 * meadow with a soft shadow under it.
 */
export function GameBoard({ children, corner }: { children: ReactNode; corner?: ReactNode }) {
  return (
    <View style={styles.boardWrap}>
      <View pointerEvents="none" style={styles.boardShadow} />
      <View pointerEvents="none" style={styles.boardShadowCore} />
      <View style={styles.boardFrame}>
        <View style={styles.board}>{children}</View>
        {corner}
      </View>
    </View>
  );
}

/** Small dots that show how far through its rounds a game is. */
export function RoundDots({ total, current }: { total: number; current: number }) {
  if (total < 2) return null;
  return (
    <View style={styles.dots} accessible accessibilityLabel={`Round ${Math.min(current + 1, total)} of ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <View key={i} style={[styles.dot, i < current && styles.dotDone, i === current && styles.dotNow]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  strip: { position: 'absolute', left: 0, right: 0 },
  butterfly: { position: 'absolute', left: 0 },
  front: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  boardWrap: { flex: 1 },
  boardShadow: { position: 'absolute', left: 6, right: 6, bottom: -12, height: 30, borderRadius: 999, backgroundColor: 'rgba(38, 64, 30, 0.12)' },
  boardShadowCore: { position: 'absolute', left: 22, right: 22, bottom: -7, height: 18, borderRadius: 999, backgroundColor: 'rgba(38, 64, 30, 0.14)' },
  boardFrame: {
    flex: 1,
    borderRadius: radius.xl,
    borderWidth: 6,
    borderBottomWidth: 11,
    borderColor: '#E3A65F',
    borderBottomColor: '#C98545',
  },
  board: {
    flex: 1,
    borderRadius: radius.xl - 6,
    backgroundColor: '#FFFBF2',
    borderWidth: 2,
    borderColor: '#F6D3A4',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  dots: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, height: 18 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#EADBC6' },
  dotDone: { backgroundColor: colors.primary },
  dotNow: { width: 16, height: 16, borderRadius: 8, backgroundColor: colors.yellow, borderWidth: 3, borderColor: colors.white },
});
