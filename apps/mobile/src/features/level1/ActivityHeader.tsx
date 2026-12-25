import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { colors, fonts, spacing } from '@/theme/tokens';

/** The activity header's height: small, so the game keeps the screen. */
export const ACTIVITY_HEADER_HEIGHT = 64;

const SIGN_W = 88;
const SIGN_H = 58;

/** The day number (or, with `label`, a month number) on a little wooden sign on a post. */
export function DaySign({ day, label = 'Day' }: { day: number; label?: string }) {
  return (
    <View style={styles.sign} accessible accessibilityRole="text" accessibilityLabel={`${label} ${day}`}>
      <Svg width={SIGN_W} height={SIGN_H} viewBox={`0 0 ${SIGN_W} ${SIGN_H}`} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="plank" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#F6BE72" />
            <Stop offset="1" stopColor="#DE9445" />
          </LinearGradient>
        </Defs>
        <Rect x={39} y={40} width={10} height={18} rx={3} fill="#B8743A" />
        <Rect x={2} y={6} width={84} height={40} rx={13} fill="#A9652C" />
        <Rect x={2} y={2} width={84} height={40} rx={13} fill="url(#plank)" />
        <Rect x={10} y={5} width={68} height={4} rx={2} fill="#FFFFFF" opacity={0.3} />
        <Path d="M12 33 Q30 30 44 34" stroke="#C97F35" strokeWidth={2} strokeLinecap="round" fill="none" opacity={0.55} />
        <Path d="M52 13 Q66 11 77 14" stroke="#C97F35" strokeWidth={2} strokeLinecap="round" fill="none" opacity={0.55} />
        <Circle cx={10} cy={11} r={2.2} fill="#8A5527" />
        <Circle cx={78} cy={33} r={2.2} fill="#8A5527" />
      </Svg>
      <View style={styles.signWords}>
        <Text style={styles.signSmall}>{label}</Text>
        <Text style={styles.signNumber} adjustsFontSizeToFit numberOfLines={1}>
          {day}
        </Text>
      </View>
    </View>
  );
}

/** The five points of a star centred at (cx, cy). */
function starPath(cx: number, cy: number, outer: number, inner: number, squash = 1): string {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    d += `${i === 0 ? 'M' : 'L'}${(cx + Math.cos(a) * r).toFixed(2)} ${(cy + Math.sin(a) * r * squash).toFixed(2)}`;
  }
  return `${d}Z`;
}
const STAR = starPath(20, 13, 9, 4, 0.9);

/** One flat stepping stone, seen from a little above; a gold star sits on it once that game is done. */
function Stone({ size, done, current }: { size: number; done: boolean; current: boolean }) {
  const top = done ? '#CDEBC0' : current ? '#FFF1C9' : '#E6DFD5';
  const side = done ? '#8DBF7E' : current ? '#D9B66E' : '#A99D8F';
  return (
    <Svg width={size} height={size * 0.75} viewBox="0 0 40 30">
      <Ellipse cx={20} cy={18.5} rx={18.5} ry={10.5} fill={side} />
      <Ellipse cx={20} cy={15} rx={18.5} ry={10.5} fill={top} />
      <Ellipse cx={14} cy={11} rx={7} ry={2.6} fill="#FFFFFF" opacity={0.45} />
      {done ? <Path d={STAR} fill="#FFC928" stroke="#E39B10" strokeWidth={1.4} strokeLinejoin="round" /> : null}
    </Svg>
  );
}

/** The soft yellow glow behind the stone of the game being played. */
function Glow({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Defs>
        <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#FFE16B" stopOpacity={0.95} />
          <Stop offset="0.55" stopColor="#FFD23F" stopOpacity={0.45} />
          <Stop offset="1" stopColor="#FFD23F" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={20} cy={20} r={20} fill="url(#glow)" />
    </Svg>
  );
}

/**
 * Stepping stones, one per game of the day: finished ones carry a star, the one being played
 * pulses a few times, then glows. `currentDone` puts the star on the current stone (with a little pop).
 */
export function SteppingStones({ orders, done, current, currentDone }: { orders: number[]; done: number[]; current: number; currentDone: boolean }) {
  const [width, setWidth] = useState(0);
  const [pulse] = useState(() => new Animated.Value(0));
  const [pop] = useState(() => new Animated.Value(currentDone ? 1 : 0));
  useEffect(() => {
    // A few pulses to catch the eye, then a steady glow (nothing moving costs nothing to draw).
    const ease = Easing.inOut(Easing.sin);
    const run = Animated.sequence([
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1, duration: 900, easing: ease, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 0, duration: 900, easing: ease, useNativeDriver: true }),
        ]),
        { iterations: 3 },
      ),
      Animated.timing(pulse, { toValue: 1, duration: 900, easing: ease, useNativeDriver: true }),
    ]);
    run.start();
    return () => run.stop();
  }, [pulse]);
  useEffect(() => {
    if (currentDone) Animated.spring(pop, { toValue: 1, friction: 4, tension: 120, useNativeDriver: true }).start();
  }, [currentDone, pop]);

  const n = Math.max(1, orders.length);
  const gap = 6;
  const unit = width > 0 ? Math.max(20, Math.min(36, (width - gap * (n - 1)) / (n + 0.25))) : 28;
  const big = unit * 1.25;
  const index = orders.indexOf(current);
  const glowScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.12] });
  const glowOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.65, 1] });
  const bob = pulse.interpolate({ inputRange: [0, 1], outputRange: [0, -2.5] });
  const popScale = pop.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.25, 1] });

  return (
    <View
      style={styles.stones}
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
      accessible
      accessibilityLabel={`Game ${index + 1} of ${n}`}
    >
      {orders.map((o) => {
        const isCurrent = o === current;
        const isDone = isCurrent ? currentDone : done.includes(o);
        const testID = `stone-${o}-${isDone ? 'done' : 'todo'}${isCurrent ? '-current' : ''}`;
        if (!isCurrent)
          return (
            <View key={o} testID={testID}>
              <Stone size={unit} done={isDone} current={false} />
            </View>
          );
        return (
          <View key={o} testID={testID} style={{ width: big, height: big * 0.75, alignItems: 'center', justifyContent: 'center' }}>
            <Animated.View
              pointerEvents="none"
              style={[styles.glow, { width: big * 1.7, height: big * 1.7, opacity: glowOpacity, transform: [{ scale: glowScale }] }]}
            >
              <Glow size={big * 1.7} />
            </Animated.View>
            <Animated.View style={{ transform: [{ translateY: bob }, { scale: popScale }] }}>
              <Stone size={big} done={isDone} current />
            </Animated.View>
          </View>
        );
      })}
    </View>
  );
}

/**
 * The top of an activity: the day sign far left, the day's games as stepping stones in the middle,
 * and today's toffee jar far right (pass it as `jar`, so toffees can fly into it). Nothing else.
 */
export function ActivityHeader({
  day,
  orders,
  done,
  current,
  currentDone,
  jar,
}: {
  day: number;
  orders: number[];
  done: number[];
  current: number;
  currentDone: boolean;
  jar: ReactNode;
}) {
  return (
    <View style={styles.header}>
      <DaySign day={day} />
      <SteppingStones orders={orders} done={done} current={current} currentDone={currentDone} />
      <View style={styles.jar}>{jar}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: ACTIVITY_HEADER_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  sign: { width: SIGN_W, height: SIGN_H, alignItems: 'center' },
  signWords: {
    position: 'absolute',
    top: 2,
    left: 6,
    right: 6,
    height: 40,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    gap: 3,
    paddingTop: 4,
  },
  signSmall: { fontFamily: fonts.extrabold, fontSize: 13, lineHeight: 30, color: '#6E3F14' },
  signNumber: {
    fontFamily: fonts.extrabold,
    fontSize: 27,
    lineHeight: 30,
    color: colors.white,
    textShadowColor: '#8A5527',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 1,
    flexShrink: 1,
  },
  stones: { flex: 1, height: ACTIVITY_HEADER_HEIGHT, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  glow: { position: 'absolute' },
  jar: { width: 60, alignItems: 'center', justifyContent: 'center' },
});
