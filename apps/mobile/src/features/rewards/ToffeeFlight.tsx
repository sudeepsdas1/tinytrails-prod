import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { playSound } from '@/features/audio/sounds';
import { ToffeeArt } from './ToffeeArt';
import { SPARKLE, type ToffeeColour } from './art';

export type Point = { x: number; y: number };

/** Points along a curved arc from `from` to `to` that rises above both (a quadratic curve). */
export function arcPoints(from: Point, to: Point, lift: number, steps = 12): Point[] {
  const control = { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - lift };
  const pts: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = (1 - t) * (1 - t);
    const b = 2 * (1 - t) * t;
    const c = t * t;
    pts.push({ x: a * from.x + b * control.x + c * to.x, y: a * from.y + b * control.y + c * to.y });
  }
  return pts;
}

/** Timings in ms: pop out, a short pause to see it spin, then the flight. */
export const FLIGHT = { pop: 280, hold: 220, fly: 700 } as const;

/**
 * A toffee that pops out at `from`, spins, flies in an arc into the jar at `to` (centres, in the
 * coordinates of the parent this is placed in), and lands with a soft "plink". The golden toffee
 * is bigger, waits longer, and leaves a trail of sparkles. All movement runs on the native driver.
 */
export function ToffeeFlight({
  from,
  to,
  colour,
  size,
  endSize,
  holdMs = FLIGHT.hold,
  onLanded,
}: {
  from: Point;
  to: Point;
  colour: ToffeeColour;
  size: number;
  endSize: number;
  holdMs?: number;
  onLanded: () => void;
}) {
  const golden = colour === 'gold';
  const [pop] = useState(() => new Animated.Value(0));
  const [fly] = useState(() => new Animated.Value(0));
  const [trail] = useState(() => (golden ? Array.from({ length: 6 }, () => new Animated.Value(0)) : []));
  const [path] = useState(() => arcPoints(from, to, golden ? 120 : 160));

  useEffect(() => {
    playSound(golden ? 'golden' : 'pop');
    const flight = Animated.timing(fly, {
      toValue: 1,
      duration: FLIGHT.fly,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: true,
    });
    const sparkles = Animated.stagger(
      55,
      trail.map((v) =>
        Animated.timing(v, { toValue: 1, duration: FLIGHT.fly, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ),
    );
    const run = Animated.sequence([
      Animated.spring(pop, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true }),
      Animated.delay(holdMs),
      Animated.parallel([flight, sparkles]),
    ]);
    run.start(({ finished }) => {
      if (!finished) return;
      playSound('plink');
      onLanded();
    });
    return () => run.stop();
    // runs once per flight
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const input = path.map((_, i) => i / (path.length - 1));
  const along = (v: Animated.Value, half: number) => ({
    translateX: v.interpolate({ inputRange: input, outputRange: path.map((p) => p.x - half) }),
    translateY: v.interpolate({ inputRange: input, outputRange: path.map((p) => p.y - half) }),
  });
  const toffee = along(fly, size / 2);
  const popScale = pop.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1] });
  const shrink = fly.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, endSize / size + 0.1, endSize / size] });
  const fade = fly.interpolate({ inputRange: [0, 0.92, 1], outputRange: [1, 1, 0] });

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {trail.map((v, i) => {
        const s = along(v, 12);
        return (
          <Animated.View
            key={i}
            style={[
              styles.abs,
              {
                opacity: v.interpolate({ inputRange: [0, 0.05, 0.7, 1], outputRange: [0, 1, 0.7, 0] }),
                transform: [
                  { translateX: s.translateX },
                  { translateY: s.translateY },
                  { scale: v.interpolate({ inputRange: [0, 1], outputRange: [1.1 - i * 0.08, 0.4] }) },
                  { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${120 + i * 30}deg`] }) },
                ],
              },
            ]}
          >
            <Image source={SPARKLE} style={styles.sparkle} accessible={false} />
          </Animated.View>
        );
      })}
      <Animated.View
        style={[
          styles.abs,
          { opacity: fade, transform: [{ translateX: toffee.translateX }, { translateY: toffee.translateY }, { scale: popScale }, { scale: shrink }] },
        ]}
      >
        <ToffeeArt colour={colour} size={size} spinning />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  abs: { position: 'absolute', left: 0, top: 0 },
  sparkle: { width: 24, height: 24 },
});
