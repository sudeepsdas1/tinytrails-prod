import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { PLAY_ART, PLAY_SIZE } from './art.generated';

/** The picture's own shape (the button standing up, facing the child), and the shadow's (96 x 24). */
const RATIO = PLAY_SIZE.height / PLAY_SIZE.width;
const SHADOW_RATIO = 24 / 96;
/** How far it floats up, and how long one float takes. */
export const FLOAT_DP = 6;
export const FLOAT_MS = 1600;

/**
 * The 3D play button (pre-rendered: a glossy blue gumdrop standing up and facing the child, with a
 * white triangle) hovering over its soft shadow. With `float`, it drifts up and down about 6 dp
 * every 1.6 s while the shadow shrinks and grows to match. On press it pushes in a little, then
 * pops back. Every motion runs on the native driver: nothing is redrawn by JavaScript.
 *
 * `width` is the button's width in dp; the touch area is at least 88 dp square.
 */
export function Play3D({
  width = 96,
  float = true,
  onPress,
  accessibilityLabel,
  testID,
  style,
  children,
}: {
  width?: number;
  float?: boolean;
  onPress?: () => void;
  accessibilityLabel: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
  /** Shown under the button (a day tag, a label). */
  children?: ReactNode;
}) {
  const [hover] = useState(() => new Animated.Value(0));
  const [press] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!float) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(hover, { toValue: 1, duration: FLOAT_MS / 2, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(hover, { toValue: 0, duration: FLOAT_MS / 2, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [float, hover]);

  const down = () => Animated.timing(press, { toValue: 1, duration: 80, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  const up = () => Animated.spring(press, { toValue: 0, friction: 3.4, tension: 240, useNativeDriver: true }).start();

  const height = Math.round(width * RATIO);
  const shadowH = Math.round(width * SHADOW_RATIO);
  // The button stands this far above the shadow's centre when resting.
  const lift = FLOAT_DP + 2;
  const touch = Math.max(88, width);
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      onPressIn={down}
      onPressOut={up}
      hitSlop={Math.max(0, Math.ceil((88 - Math.min(width, height + lift)) / 2))}
      style={[styles.root, { minWidth: touch }, style]}
    >
      <View style={{ width, height: height + lift + shadowH / 2 }}>
        <Animated.Image
          source={PLAY_ART.shadow}
          resizeMode="stretch"
          style={[
            styles.abs,
            {
              width,
              height: shadowH,
              top: height + lift - shadowH / 2,
              transform: [
                { scaleX: Animated.add(hover.interpolate({ inputRange: [0, 1], outputRange: [1, 0.82] }), press.interpolate({ inputRange: [0, 1], outputRange: [0, 0.14] })) },
                { scaleY: hover.interpolate({ inputRange: [0, 1], outputRange: [1, 0.82] }) },
              ],
              opacity: hover.interpolate({ inputRange: [0, 1], outputRange: [1, 0.75] }),
            },
          ]}
        />
        <Animated.View
          style={[
            styles.abs,
            {
              width,
              height,
              top: 0,
              transformOrigin: '50% 100%',
              transform: [
                { translateY: Animated.add(hover.interpolate({ inputRange: [0, 1], outputRange: [0, -FLOAT_DP] }), press.interpolate({ inputRange: [-0.4, 0, 1], outputRange: [0, 0, lift / 2] })) },
                { scaleX: press.interpolate({ inputRange: [-0.4, 0, 1], outputRange: [0.97, 1, 0.92] }) },
                { scaleY: press.interpolate({ inputRange: [-0.4, 0, 1], outputRange: [1.05, 1, 0.88] }) },
              ],
            },
          ]}
        >
          <Image source={PLAY_ART.button} style={{ width, height }} resizeMode="contain" />
        </Animated.View>
      </View>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center', minHeight: 88, justifyContent: 'center' },
  abs: { position: 'absolute', left: 0 },
});
