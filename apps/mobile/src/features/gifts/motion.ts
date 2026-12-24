import { useCallback, useMemo, useState } from 'react';
import { Animated, Easing } from 'react-native';
import type { GiftMotion } from '@tinytrails/models';

const DURATION: Record<GiftMotion, number> = {
  bounce: 900,
  wiggle: 700,
  hop: 800,
  drive: 1000,
  fly: 1100,
  spin: 900,
  rock: 1000,
  tip: 1100,
};

type Value = Animated.AnimatedInterpolation<number | string>;
type Transform = ({ translateX: Value } | { translateY: Value } | { scaleY: Value } | { rotate: Value })[];

/** How each kind of gift moves when tapped: a ball bounces, a car drives a little way and back. */
export function motionTransform(motion: GiftMotion, t: Animated.Value): Transform {
  const at = (input: number[], output: number[] | string[]) =>
    t.interpolate({ inputRange: input, outputRange: output as number[] });
  switch (motion) {
    case 'bounce':
      return [
        { translateY: at([0, 0.2, 0.4, 0.6, 0.75, 0.9, 1], [0, -36, 0, -18, 0, -6, 0]) },
        { scaleY: at([0, 0.38, 0.42, 0.5, 1], [1, 1, 0.85, 1, 1]) },
      ];
    case 'wiggle':
      return [{ rotate: at([0, 0.2, 0.4, 0.6, 0.8, 1], ['0deg', '-12deg', '12deg', '-8deg', '6deg', '0deg']) }];
    case 'hop':
      return [
        { translateY: at([0, 0.25, 0.5, 0.75, 1], [0, -28, 0, -28, 0]) },
        { rotate: at([0, 0.25, 0.5, 0.75, 1], ['0deg', '-6deg', '0deg', '6deg', '0deg']) },
      ];
    case 'drive':
      return [
        { translateX: at([0, 0.15, 0.55, 1], [0, -8, 34, 0]) },
        { rotate: at([0, 0.15, 0.3, 0.55, 0.7, 1], ['0deg', '2deg', '-2deg', '0deg', '2deg', '0deg']) },
      ];
    case 'fly':
      return [
        { translateY: at([0, 0.35, 0.7, 1], [0, -44, -26, 0]) },
        { translateX: at([0, 0.35, 0.7, 1], [0, 10, -8, 0]) },
        { rotate: at([0, 0.35, 0.7, 1], ['0deg', '-10deg', '8deg', '0deg']) },
      ];
    case 'spin':
      return [
        { rotate: at([0, 1], ['0deg', '360deg']) },
        { translateY: at([0, 0.5, 1], [0, -10, 0]) },
      ];
    case 'rock':
      return [{ rotate: at([0, 0.2, 0.4, 0.6, 0.8, 1], ['0deg', '10deg', '-10deg', '7deg', '-5deg', '0deg']) }];
    case 'tip':
      return [{ rotate: at([0, 0.3, 0.7, 1], ['0deg', '-24deg', '-24deg', '0deg']) }];
  }
}

/** A gift's tap motion, on the native thread. `play` starts it again from the beginning. */
export function useGiftMotion(motion: GiftMotion) {
  const [t] = useState(() => new Animated.Value(0));
  const transform = useMemo(() => motionTransform(motion, t), [motion, t]);
  const play = useCallback(() => {
    t.stopAnimation();
    t.setValue(0);
    Animated.timing(t, {
      toValue: 1,
      duration: DURATION[motion],
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [motion, t]);
  return { transform, play };
}
