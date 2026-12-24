import { Illustration } from '@tinytrails/art';
import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

/** Where the fingertip is in the hand picture (ui/hand_point.svg), as a share of its size. */
const TIP = { x: 0.395, y: 0.08 };
const TAP_MS = 2100;
const DRAG_MS = 2600;

function Ripple({ t, at, size }: { t: Animated.Value; at: [number, number]; size: number }) {
  const [a, b] = at;
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.ripple,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          marginLeft: -size / 2,
          marginTop: -size / 2,
          opacity: t.interpolate({ inputRange: [0, a, a + 0.01, b, 1], outputRange: [0, 0, 0.95, 0, 0], extrapolate: 'clamp' }),
          transform: [{ scale: t.interpolate({ inputRange: [0, a, b, 1], outputRange: [0.2, 0.2, 1.5, 1.5], extrapolate: 'clamp' }) }],
        },
      ]}
    />
  );
}

/**
 * A friendly pointing hand that shows the child what to do, laid over the thing to touch (its
 * fingertip sits on the centre of its parent). For a tap it taps twice with a ripple; with `drag`
 * it presses, slides along a dotted path by (dx, dy) and lets go. It plays once, then calls `onDone`.
 */
export function PointerHand({ size = 84, drag, onDone }: { size?: number; drag?: { dx: number; dy: number }; onDone?: () => void }) {
  const [t] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const run = Animated.timing(t, { toValue: 1, duration: drag ? DRAG_MS : TAP_MS, easing: Easing.linear, useNativeDriver: true });
    run.start(({ finished }) => {
      if (finished) onDone?.();
    });
    return () => run.stop();
    // plays once per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const press = drag
    ? t.interpolate({ inputRange: [0, 0.2, 0.26, 0.78, 0.84, 1], outputRange: [0, 0, 1, 1, 0, 0], extrapolate: 'clamp' })
    : t.interpolate({ inputRange: [0, 0.26, 0.31, 0.38, 0.56, 0.61, 0.68, 1], outputRange: [0, 0, 1, 0, 0, 1, 0, 0], extrapolate: 'clamp' });
  const slide = drag ? t.interpolate({ inputRange: [0, 0.28, 0.76, 1], outputRange: [0, 0, 1, 1], extrapolate: 'clamp' }) : null;
  const opacity = t.interpolate({ inputRange: [0, 0.1, 0.88, 1], outputRange: [0, 1, 1, 0] });
  const approach = t.interpolate({ inputRange: [0, 0.16, 1], outputRange: [1, 0, 0], extrapolate: 'clamp' });

  const dots = drag
    ? Array.from({ length: 7 }, (_, i) => {
        const f = (i + 1) / 8;
        return { x: drag.dx * f, y: drag.dy * f - Math.sin(f * Math.PI) * 24, f };
      })
    : [];

  return (
    <View pointerEvents="none" style={styles.anchor} testID="pointer-hand">
      {dots.map((d, i) => (
        <Animated.View
          key={i}
          style={[
            styles.dot,
            {
              left: d.x - 5,
              top: d.y - 5,
              opacity: t.interpolate({ inputRange: [0, 0.12 + d.f * 0.1, 0.2 + d.f * 0.1, 0.9, 1], outputRange: [0, 0, 0.9, 0.9, 0], extrapolate: 'clamp' }),
            },
          ]}
        />
      ))}
      {drag ? (
        <Ripple t={t} at={[0.22, 0.4]} size={size * 0.8} />
      ) : (
        <>
          <Ripple t={t} at={[0.3, 0.5]} size={size * 0.9} />
          <Ripple t={t} at={[0.6, 0.8]} size={size * 0.9} />
        </>
      )}
      <Animated.View
        style={{
          position: 'absolute',
          left: -size * TIP.x,
          top: -size * TIP.y,
          opacity,
          transform: [
            { translateX: Animated.add(approach.interpolate({ inputRange: [0, 1], outputRange: [0, size * 0.35] }), slide ? slide.interpolate({ inputRange: [0, 1], outputRange: [0, drag!.dx] }) : 0) },
            {
              translateY: Animated.add(
                Animated.add(approach.interpolate({ inputRange: [0, 1], outputRange: [0, size * 0.45] }), press.interpolate({ inputRange: [0, 1], outputRange: [0, 5] })),
                slide ? slide.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, drag!.dy / 2 - 24, drag!.dy] }) : 0,
              ),
            },
            { scale: press.interpolate({ inputRange: [0, 1], outputRange: [1, 0.86] }) },
          ],
          transformOrigin: `${TIP.x * 100}% ${TIP.y * 100}%`,
        }}
      >
        <Illustration slug="hand_point" size={size} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  // a zero-size point at the centre of the parent: the fingertip goes here
  anchor: { position: 'absolute', left: '50%', top: '50%', width: 0, height: 0, zIndex: 20, overflow: 'visible' },
  ripple: { position: 'absolute', left: 0, top: 0, borderWidth: 5, borderColor: '#FFFFFF', backgroundColor: 'rgba(255, 210, 63, 0.35)' },
  dot: { position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: '#FFC93C' },
});
