import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import { playSound } from '@/features/audio/sounds';
import { SPARKLE } from '@/features/rewards/art';
import { STORY_ENTRY_ART } from '@/features/ui3d/art.generated';

/** The entry's size on the trail (88 to 96 dp, as a child's tap needs). */
export const STORY_ENTRY_SIZE = 96;
/** A "look at me" twinkle once every this long. */
export const SPARKLE_EVERY_MS = 6000;
const TWINKLE_MS = 1100;

/** Where the three twinkles sit on the picture, how big they get and when each starts (0 to 1). */
const TWINKLES = [
  { x: 0.16, y: 0.12, size: 26, at: 0 },
  { x: 0.78, y: 0.06, size: 20, at: 0.18 },
  { x: 0.86, y: 0.6, size: 16, at: 0.34 },
];

/**
 * The Stories and Rhymes entry on the trail: a pre-rendered 3D tree stump with a glowing open book
 * inside, music notes floating up and a little owl on top, outlined in white and ink so it never
 * blends into the trees. Every 6 seconds three golden sparkles twinkle round it; it squashes when
 * pressed. The motion runs on the native driver, so a waiting screen costs almost nothing.
 */
export function StoryEntryButton({ onPress }: { onPress: () => void }) {
  const [twinkle] = useState(() => new Animated.Value(0));
  const [press] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(SPARKLE_EVERY_MS - TWINKLE_MS),
        Animated.timing(twinkle, { toValue: 1, duration: TWINKLE_MS, easing: Easing.linear, useNativeDriver: true }),
        Animated.timing(twinkle, { toValue: 0, duration: 0, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [twinkle]);
  return (
    <Pressable
      testID="stories-button"
      accessibilityRole="button"
      accessibilityLabel="Stories and rhymes"
      hitSlop={4}
      onPressIn={() => Animated.timing(press, { toValue: 1, duration: 80, useNativeDriver: true }).start()}
      onPressOut={() => Animated.spring(press, { toValue: 0, friction: 3.5, tension: 240, useNativeDriver: true }).start()}
      onPress={() => {
        playSound('pop');
        onPress();
      }}
      style={styles.hit}
    >
      <Animated.View
        style={{
          transformOrigin: '50% 100%',
          transform: [
            { scaleX: press.interpolate({ inputRange: [-0.4, 0, 1], outputRange: [0.95, 1, 1.08] }) },
            { scaleY: press.interpolate({ inputRange: [-0.4, 0, 1], outputRange: [1.06, 1, 0.9] }) },
          ],
        }}
      >
        <Image source={STORY_ENTRY_ART} style={styles.picture} contentFit="contain" />
      </Animated.View>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {TWINKLES.map((t) => {
          const a = t.at;
          const b = Math.min(1, a + 0.5);
          return (
            <Animated.View
              key={t.x}
              style={[
                styles.twinkle,
                {
                  left: t.x * STORY_ENTRY_SIZE - t.size / 2,
                  top: t.y * STORY_ENTRY_SIZE - t.size / 2,
                  transform: [
                    { scale: twinkle.interpolate({ inputRange: [0, a, (a + b) / 2, b, 1], outputRange: [0, 0, 1, 0, 0] }) },
                    { rotate: twinkle.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '90deg'] }) },
                  ],
                },
              ]}
            >
              <Image source={SPARKLE} style={{ width: t.size, height: t.size }} contentFit="contain" />
            </Animated.View>
          );
        })}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hit: { width: STORY_ENTRY_SIZE, height: STORY_ENTRY_SIZE },
  picture: { width: STORY_ENTRY_SIZE, height: STORY_ENTRY_SIZE },
  twinkle: { position: 'absolute' },
});
