import { Illustration } from '@tinytrails/art';
import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';

/** A faint hand that taps where the child should tap. Laid over the thing to tap. */
export function GhostHand({ size = 72 }: { size?: number }) {
  const [t] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(t, {
          toValue: 1,
          duration: 500,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(t, {
          toValue: 0,
          duration: 500,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [t]);
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.hand,
        {
          opacity: 0.85,
          transform: [
            { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [14, -4] }) },
            { scale: t.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) },
          ],
        },
      ]}
    >
      <Illustration slug="hand_ghost" size={size} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  hand: { position: 'absolute', right: -6, bottom: -18, zIndex: 5 },
});
