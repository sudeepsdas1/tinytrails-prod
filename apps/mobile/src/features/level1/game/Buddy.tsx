import { Illustration } from '@tinytrails/art';
import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { Confetti } from '@/features/gifts/Confetti';
import { colors, fonts } from '@/theme/tokens';
import { useGameFeel } from './feel';

/**
 * The buddy peeking over the corner of the game board. A right answer makes it jump and cheer;
 * a wrong one gets a puzzled head tilt and a little "?" bubble. Otherwise it keeps still (a still
 * screen costs nothing to draw). With `onPress`, a tap makes it nod as if talking and says the
 * instruction again (its touch area is at least 88 dp).
 */
export function CornerBuddy({ buddy, size = 76, onPress }: { buddy: string; size?: number; onPress?: () => void }) {
  const mood = useGameFeel((s) => s.mood);
  const beat = useGameFeel((s) => s.beat);
  const [jump] = useState(() => new Animated.Value(0));
  const [tilt] = useState(() => new Animated.Value(0));
  const [talk] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (beat === 0) return;
    if (mood === 'cheer') {
      jump.setValue(0);
      Animated.timing(jump, { toValue: 1, duration: 750, easing: Easing.linear, useNativeDriver: true }).start();
    } else if (mood === 'hmm') {
      tilt.setValue(0);
      Animated.timing(tilt, { toValue: 1, duration: 1500, easing: Easing.linear, useNativeDriver: true }).start();
    }
  }, [beat, mood, jump, tilt]);

  const tap = () => {
    talk.setValue(0);
    Animated.timing(talk, { toValue: 1, duration: 600, easing: Easing.linear, useNativeDriver: true }).start();
    onPress?.();
  };
  const slop = Math.max(0, Math.ceil((88 - size) / 2));

  return (
    <View pointerEvents={onPress ? 'box-none' : 'none'} style={[styles.corner, { width: size, height: size }]}>
      {onPress ? (
        <Pressable
          testID="buddy-repeat"
          accessibilityRole="button"
          accessibilityLabel="Say it again"
          onPress={tap}
          hitSlop={slop}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      <Animated.View
        pointerEvents="none"
        style={{
          transformOrigin: '50% 100%',
          transform: [
            { rotate: talk.interpolate({ inputRange: [0, 0.2, 0.45, 0.7, 1], outputRange: ['0deg', '7deg', '-6deg', '4deg', '0deg'] }) },
            { scale: talk.interpolate({ inputRange: [0, 0.2, 0.45, 0.7, 1], outputRange: [1, 1.08, 1, 1.05, 1] }) },
            { translateY: jump.interpolate({ inputRange: [0, 0.3, 0.5, 0.7, 1], outputRange: [0, -30, 0, -12, 0] }) },
            { rotate: tilt.interpolate({ inputRange: [0, 0.15, 0.8, 1], outputRange: ['0deg', '-14deg', '-14deg', '0deg'] }) },
            { scaleY: jump.interpolate({ inputRange: [0, 0.12, 0.3, 0.5, 0.56, 1], outputRange: [1, 0.88, 1.08, 0.92, 1, 1] }) },
            { scaleX: jump.interpolate({ inputRange: [0, 0.12, 0.3, 0.5, 0.56, 1], outputRange: [1, 1.1, 0.94, 1.08, 1, 1] }) },
          ],
        }}
      >
        <Illustration slug={`buddy_${buddy}`} size={size} />
      </Animated.View>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.bubble,
          {
            opacity: tilt.interpolate({ inputRange: [0, 0.1, 0.8, 1], outputRange: [0, 1, 1, 0] }),
            transform: [{ scale: tilt.interpolate({ inputRange: [0, 0.12, 0.2, 1], outputRange: [0.4, 1.15, 1, 1] }) }],
          },
        ]}
      >
        <Text style={styles.bubbleText}>?</Text>
      </Animated.View>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.cheer,
          {
            opacity: jump.interpolate({ inputRange: [0, 0.05, 0.75, 1], outputRange: [0, 1, 1, 0] }),
            transform: [{ scale: jump.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0.4, 1.1, 1] }) }, { rotate: '-12deg' }],
          },
        ]}
      >
        <Illustration slug="star" size={30} />
      </Animated.View>
    </View>
  );
}

/**
 * The end of a game: confetti and stars burst out and the buddy dances for about a second and a
 * half (while the toffee flies to the jar above it).
 */
export function WinBurst({ buddy, size = 150 }: { buddy: string; size?: number }) {
  const [t] = useState(() => new Animated.Value(0));
  const [fire, setFire] = useState(0);
  useEffect(() => {
    const id = setTimeout(() => setFire(1), 0);
    Animated.timing(t, { toValue: 1, duration: 1500, easing: Easing.linear, useNativeDriver: true }).start();
    return () => clearTimeout(id);
  }, [t]);
  const steps = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1];
  return (
    <View pointerEvents="none" style={styles.win} accessible accessibilityLabel="Well done!">
      <Confetti fire={fire} count={26} spread={170} />
      {[0, 1, 2, 3, 4].map((i) => {
        const a = -Math.PI / 2 + (i - 2) * 0.62;
        return (
          <Animated.View
            key={i}
            style={[
              styles.star,
              {
                opacity: t.interpolate({ inputRange: [0, 0.08, 0.75, 1], outputRange: [0, 1, 1, 0] }),
                transform: [
                  { translateX: t.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, Math.cos(a) * 130, Math.cos(a) * 150] }) },
                  { translateY: t.interpolate({ inputRange: [0, 0.4, 1], outputRange: [40, 40 + Math.sin(a) * 130, 60 + Math.sin(a) * 120] }) },
                  { scale: t.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0.3, 1.2, 0.9] }) },
                  { rotate: t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${i % 2 ? 200 : -200}deg`] }) },
                ],
              },
            ]}
          >
            <Illustration slug="star" size={44} />
          </Animated.View>
        );
      })}
      <Animated.View
        style={{
          marginTop: size * 0.9,
          transformOrigin: '50% 100%',
          transform: [
            { translateY: t.interpolate({ inputRange: steps, outputRange: [0, -26, 0, -26, 0, -26, 0, -18, 0] }) },
            { rotate: t.interpolate({ inputRange: steps, outputRange: ['0deg', '-10deg', '0deg', '10deg', '0deg', '-10deg', '0deg', '8deg', '0deg'] }) },
            { scale: t.interpolate({ inputRange: [0, 0.12, 1], outputRange: [0.6, 1, 1] }) },
          ],
        }}
      >
        <Illustration slug={`buddy_${buddy}`} size={size} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  corner: { position: 'absolute', right: -8, bottom: -10 },
  bubble: {
    position: 'absolute',
    top: -18,
    left: -12,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.white,
    borderWidth: 3,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubbleText: { fontFamily: fonts.extrabold, fontSize: 20, lineHeight: 24, color: colors.ink },
  cheer: { position: 'absolute', top: -20, right: -2 },
  win: { flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  star: { position: 'absolute' },
});
