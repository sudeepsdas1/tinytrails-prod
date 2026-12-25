import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radius } from '@/theme/tokens';

const LIP = 6;

/** A ring of little sparkles that bursts out from the centre each time `fire` changes. */
export function Sparkles({ fire, spread = 70 }: { fire: number; spread?: number }) {
  const [p] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (fire <= 0) return;
    p.setValue(0);
    Animated.timing(p, { toValue: 1, duration: 650, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  }, [fire, p]);
  return (
    <View pointerEvents="none" style={styles.sparkles}>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2 + 0.3;
        const r = spread * (i % 2 ? 0.75 : 1);
        return (
          <Animated.View
            key={i}
            style={[
              styles.spark,
              i % 2 ? styles.sparkWhite : null,
              {
                opacity: p.interpolate({ inputRange: [0, 0.1, 0.7, 1], outputRange: [0, 1, 1, 0] }),
                transform: [
                  { translateX: p.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(a) * r] }) },
                  { translateY: p.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(a) * r] }) },
                  { rotate: '45deg' },
                  { scale: p.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0.3, 1.2, 0.5] }) },
                ],
              },
            ]}
          />
        );
      })}
    </View>
  );
}

/** A soft pulsing glow behind something the child should look at. */
function Glow({ radius: r }: { radius: number }) {
  const [g] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(g, { toValue: 1, duration: 650, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(g, { toValue: 0, duration: 650, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [g]);
  return (
    <Animated.View
      pointerEvents="none"
      testID="glow"
      style={[
        styles.glow,
        {
          borderRadius: r + 10,
          opacity: g.interpolate({ inputRange: [0, 1], outputRange: [0.45, 1] }),
          transform: [{ scale: g.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] }) }],
        },
      ]}
    />
  );
}

/**
 * A big, chunky 3D button for child screens: a face on a darker lip that presses down when
 * touched, with a squash on the press and a springy stretch on the release (it starts on the
 * touch itself, well inside 100 ms). `wobble` (a counter) shakes it gently for a wrong answer,
 * `sparkle` (a counter) bursts sparkles for a right one, `glow` pulses a halo behind it.
 * `ground` puts a soft shadow under it that stays on the ground while it squashes; `bare` drops
 * the face and lip, for a child that is already a 3D toy (a letter block).
 */
export function Squishy({
  children,
  onPress,
  accessibilityLabel,
  accessibilityRole = 'button',
  disabled,
  done,
  glow,
  wobble = 0,
  sparkle = 0,
  rounded = radius.lg,
  face = colors.surface,
  lip = '#E6D3BC',
  style,
  faceStyle,
  testID,
  checked,
  slop = 6,
  ground = false,
  bare = false,
}: {
  children: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
  accessibilityRole?: 'button' | 'switch';
  disabled?: boolean;
  /** Already found: sits pressed in, a little faded, with a green edge. */
  done?: boolean;
  glow?: boolean;
  wobble?: number;
  sparkle?: number;
  rounded?: number;
  face?: string;
  lip?: string;
  style?: StyleProp<ViewStyle>;
  faceStyle?: StyleProp<ViewStyle>;
  testID?: string;
  /** For a switch: whether it is on. */
  checked?: boolean;
  /** Extra touch area around it, for small buttons (tap targets are at least 88 dp). */
  slop?: number;
  /** A soft shadow on the ground under it (game pieces). */
  ground?: boolean;
  /** No face colour, edge or lip: the child is the toy. */
  bare?: boolean;
}) {
  const [press] = useState(() => new Animated.Value(0));
  const [shake] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (wobble <= 0) return;
    shake.setValue(0);
    Animated.sequence([
      Animated.timing(shake, { toValue: 1, duration: 70, useNativeDriver: true }),
      Animated.timing(shake, { toValue: -0.8, duration: 110, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 0.5, duration: 100, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 0, duration: 90, useNativeDriver: true }),
    ]).start();
  }, [wobble, shake]);

  const down = () =>
    Animated.timing(press, { toValue: 1, duration: 70, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  const up = () => Animated.spring(press, { toValue: 0, friction: 3.2, tension: 260, useNativeDriver: true }).start();

  const sink = done ? LIP - 1 : 0;
  return (
    <Pressable
      testID={testID}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={checked === undefined ? { disabled: !!disabled } : { disabled: !!disabled, checked }}
      disabled={disabled}
      onPressIn={down}
      onPressOut={up}
      onPress={onPress}
      hitSlop={slop}
      style={style}
    >
      {ground ? <GroundShadow /> : null}
      <Animated.View
        style={{
          transformOrigin: '50% 100%',
          transform: [
            { translateX: shake.interpolate({ inputRange: [-1, 1], outputRange: [-9, 9] }) },
            { rotate: shake.interpolate({ inputRange: [-1, 1], outputRange: ['-4deg', '4deg'] }) },
            // squash when pressed; the spring's overshoot past 0 gives the stretch
            { scaleX: press.interpolate({ inputRange: [-0.4, 0, 1], outputRange: [0.95, 1, 1.07] }) },
            { scaleY: press.interpolate({ inputRange: [-0.4, 0, 1], outputRange: [1.07, 1, 0.9] }) },
          ],
        }}
      >
        {glow ? <Glow radius={rounded} /> : null}
        {bare ? null : <View style={[styles.lip, { borderRadius: rounded, backgroundColor: done ? '#9ED8B8' : lip }]} />}
        <Animated.View
          style={[
            styles.face,
            { borderRadius: rounded, backgroundColor: face, marginBottom: LIP },
            done && styles.faceDone,
            bare && styles.bare,
            bare && done && styles.bareDone,
            faceStyle,
            {
              transform: [
                { translateY: Animated.add(press.interpolate({ inputRange: [-0.4, 0, 1], outputRange: [0, 0, LIP - 1], extrapolateLeft: 'clamp' }), sink) },
              ],
            },
          ]}
        >
          {children}
        </Animated.View>
        <Sparkles fire={sparkle} />
      </Animated.View>
    </Pressable>
  );
}

/** Two soft ellipses, a wide faint one and a smaller darker one, read as a blurred shadow. */
function GroundShadow() {
  return (
    <View pointerEvents="none" style={styles.ground}>
      <View style={styles.groundWide} />
      <View style={styles.groundCore} />
    </View>
  );
}

const styles = StyleSheet.create({
  ground: { position: 'absolute', left: 0, right: 0, bottom: -10, height: 18, alignItems: 'center', justifyContent: 'center' },
  groundWide: { position: 'absolute', left: '4%', right: '4%', top: 2, bottom: 0, borderRadius: 999, backgroundColor: 'rgba(38, 64, 30, 0.10)' },
  groundCore: { position: 'absolute', left: '14%', right: '14%', top: 5, bottom: 3, borderRadius: 999, backgroundColor: 'rgba(38, 64, 30, 0.12)' },
  bare: { backgroundColor: 'transparent', borderWidth: 0 },
  bareDone: { opacity: 0.55 },
  lip: { position: 'absolute', left: 0, right: 0, top: LIP, bottom: 0 },
  face: { alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#F1E4D3' },
  faceDone: { borderColor: colors.success, opacity: 0.7 },
  glow: { position: 'absolute', left: -10, right: -10, top: -10, bottom: -4, backgroundColor: 'rgba(255, 214, 64, 0.55)', borderWidth: 4, borderColor: '#FFD23F' },
  sparkles: { position: 'absolute', left: '50%', top: '50%', width: 0, height: 0, overflow: 'visible' },
  spark: { position: 'absolute', left: -6, top: -6, width: 12, height: 12, borderRadius: 2, backgroundColor: '#FFC93C' },
  sparkWhite: { backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: '#FFC93C' },
});
