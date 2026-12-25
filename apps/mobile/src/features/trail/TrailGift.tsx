import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet } from 'react-native';
import { GIFT_ART } from '@/features/gifts/art.generated';
import { giftForDay } from '@/features/gifts/gifts';

/** Where the toy's base sits in its picture (the pre-rendered toys fill the middle ~58%). */
export const GIFT_BASE = 0.79;

/**
 * The gift waiting beside every 10th day on the trail: the toy itself once its day is finished,
 * and its soft outline until then (as on the Memories shelf). It bobs gently and opens the day
 * when tapped. Used by both trails; the 3D trail scales it with distance.
 */
export function TrailGift({
  day,
  won,
  size,
  onPress,
}: {
  day: number;
  won: boolean;
  /** Width and height of the picture, in dp. */
  size: number;
  onPress: (day: number) => void;
}) {
  const gift = giftForDay(day);
  const art = gift ? GIFT_ART[gift.id] : undefined;
  const [bob] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const half = (to: number) =>
      Animated.timing(bob, {
        toValue: to,
        duration: 1200,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      });
    const loop = Animated.loop(Animated.sequence([half(1), half(0)]));
    loop.start();
    return () => loop.stop();
  }, [bob]);
  if (!gift || !art) return null;
  const lift = bob.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.05] });
  const shrink = bob.interpolate({ inputRange: [0, 1], outputRange: [1, 0.82] });
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        won ? `${gift.label}, your gift from day ${day}` : `A gift waits on day ${day}`
      }
      onPress={() => onPress(day)}
      style={{ width: size, height: size }}
    >
      {/* A soft shadow on the ground under the toy; it shrinks as the toy floats up. */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.shadow,
          {
            width: size * 0.44,
            height: size * 0.1,
            borderRadius: size * 0.05,
            left: size * 0.28,
            top: size * GIFT_BASE - size * 0.05,
            opacity: won ? 1 : 0.6,
            transform: [{ scaleX: shrink }],
          },
        ]}
      />
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateY: lift }] }]}>
        <Image
          source={won ? art.still : art.soon}
          style={StyleSheet.absoluteFill}
          contentFit="contain"
          accessible={false}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  shadow: { position: 'absolute', backgroundColor: 'rgba(30, 60, 20, 0.22)' },
});
