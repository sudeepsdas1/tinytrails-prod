import { Illustration } from '@tinytrails/art';
import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';
import { playSound } from '@/features/audio/sounds';
import { colors, fonts, shadows } from '@/theme/tokens';
import { CLOUD_ART } from './cloud';

const CLOUD_W = 112;
const CLOUD_H = 90;

function Glow() {
  return (
    <Svg width={CLOUD_W + 40} height={CLOUD_H + 30} viewBox="0 0 152 120" style={styles.glow}>
      <Defs>
        <RadialGradient id="cloudGlow" cx="50%" cy="55%" r="50%">
          <Stop offset="0" stopColor="#FFF3B0" stopOpacity={0.95} />
          <Stop offset="0.6" stopColor="#FFE16B" stopOpacity={0.4} />
          <Stop offset="1" stopColor="#FFE16B" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Ellipse cx={76} cy={64} rx={76} ry={56} fill="url(#cloudGlow)" />
    </Svg>
  );
}

/**
 * The Stories and Rhymes button on the trail: a fluffy 3D cloud carrying an open book, on a soft
 * glow. It floats up and down for a few seconds, rests, and floats again (a still screen costs
 * nothing to draw), and squashes when pressed.
 */
export function CloudButton({ onPress }: { onPress: () => void }) {
  const [bob] = useState(() => new Animated.Value(0));
  const [press] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const float = Animated.timing(bob, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true });
    const sink = Animated.timing(bob, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true });
    const loop = Animated.loop(Animated.sequence([float, sink, float, sink, Animated.delay(5000)]));
    loop.start();
    return () => loop.stop();
  }, [bob]);
  return (
    <Pressable
      testID="stories-button"
      accessibilityRole="button"
      accessibilityLabel="Stories and rhymes"
      hitSlop={8}
      onPressIn={() => Animated.timing(press, { toValue: 1, duration: 80, useNativeDriver: true }).start()}
      onPressOut={() => Animated.spring(press, { toValue: 0, friction: 3.5, tension: 240, useNativeDriver: true }).start()}
      onPress={() => {
        playSound('pop');
        onPress();
      }}
      style={styles.cloudHit}
    >
      <Animated.View
        style={{
          transform: [
            { translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -8] }) },
            { scaleX: press.interpolate({ inputRange: [-0.4, 0, 1], outputRange: [0.95, 1, 1.08] }) },
            { scaleY: press.interpolate({ inputRange: [-0.4, 0, 1], outputRange: [1.06, 1, 0.9] }) },
          ],
        }}
      >
        <Glow />
        <Image source={CLOUD_ART} style={{ width: CLOUD_W, height: CLOUD_H }} contentFit="contain" />
      </Animated.View>
    </Pressable>
  );
}

/** A small round button for grown-ups (the parental gate comes first), balancing the cloud. */
export function GrownUpsButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable testID="grownups-button" accessibilityRole="button" accessibilityLabel="For grown-ups" hitSlop={8} onPress={onPress} style={styles.grownups}>
      {({ pressed }) => (
        <>
          <View style={[styles.grownupsCircle, pressed && { transform: [{ scale: 0.94 }] }]}>
            <Illustration slug="parent" size={36} />
          </View>
          <Text style={styles.grownupsText}>Grown-ups</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cloudHit: { width: CLOUD_W, height: CLOUD_H + 8, alignItems: 'center', justifyContent: 'center' },
  glow: { position: 'absolute', left: -20, top: -14 },
  grownups: { alignItems: 'center', width: 76 },
  grownupsCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.card,
  },
  grownupsText: { fontFamily: fonts.bold, fontSize: 12, color: colors.text, marginTop: 2, textShadowColor: colors.white, textShadowRadius: 4 },
});
