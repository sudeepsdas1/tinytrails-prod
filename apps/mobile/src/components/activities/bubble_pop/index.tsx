import { useEffect, useMemo, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui';
import { playSound } from '@/features/audio/sounds';
import { colors, spacing } from '@/theme/tokens';
import { Frame } from '../kit/Frame';
import { useFeedback, useSayOnShow } from '../kit/hooks';
import { rng } from '../kit/items';
import { num } from '../kit/params';
import type { ActivityProps } from '../types';

const PALETTE: { name: string; color: string }[] = [
  { name: 'red', color: '#FF6B6B' },
  { name: 'blue', color: colors.sky },
  { name: 'yellow', color: colors.yellow },
  { name: 'green', color: colors.mint },
  { name: 'purple', color: colors.lavender },
];

function Bubble({
  color,
  name,
  x,
  delay,
  onPress,
}: {
  color: string;
  name: string;
  x: number;
  delay: number;
  onPress: () => void;
}) {
  const [rise] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(rise, { toValue: 1, duration: 4200, useNativeDriver: true }),
        Animated.timing(rise, { toValue: 0, duration: 0, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [rise, delay]);
  return (
    <Animated.View
      style={[
        styles.bubbleWrap,
        { left: `${x}%` },
        {
          transform: [
            { translateY: rise.interpolate({ inputRange: [0, 1], outputRange: [300, -20] }) },
          ],
        },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${name} bubble`}
        onPress={onPress}
        style={[styles.bubble, { backgroundColor: color }]}
      />
    </Animated.View>
  );
}

/** Bubbles float up. Pop the named colour to fill the meter; other colours bounce and say their name. */
export function BubblePop({ topic, say, line, onDone }: ActivityProps) {
  const goal = Math.max(1, num(topic.params, 'goal', 5));
  const colourCount = Math.max(2, Math.min(num(topic.params, 'colours', 2), PALETTE.length));
  const named = PALETTE.find((p) => topic.topic.toLowerCase().includes(p.name));
  const palette = useMemo(() => {
    const target = named ?? (PALETTE[0] as (typeof PALETTE)[number]);
    const rest = PALETTE.filter((p) => p.name !== target.name).slice(0, colourCount - 1);
    return { target, all: [target, ...rest] };
  }, [named, colourCount]);
  const bubbles = useMemo(() => {
    const random = rng(topic.id);
    return Array.from({ length: 8 }, (_, i) => ({
      id: i,
      color: palette.all[i % palette.all.length] as (typeof PALETTE)[number],
      x: 4 + ((i * 12 + Math.floor(random() * 6)) % 80),
      delay: i * 450,
    }));
  }, [topic.id, palette]);
  const [pops, setPops] = useState(0);
  const { praise } = useFeedback({ say, line, topic });
  const prompt = line(topic.voice.prompt ?? 'Pop the bubbles!', { colour: palette.target.name });
  useSayOnShow(say, prompt);

  const pop = (name: string) => {
    playSound('pop');
    if (name === palette.target.name) {
      const next = pops + 1;
      setPops(next);
      if (next >= goal) {
        praise();
        onDone();
      }
    } else say(name);
  };

  return (
    <Frame caption={prompt} onReplay={() => say(prompt)}>
      <View style={styles.meter} accessibilityLabel={`${pops} of ${goal} popped`}>
        <View
          style={[
            styles.fill,
            {
              width: `${Math.min(100, (pops / goal) * 100)}%`,
              backgroundColor: palette.target.color,
            },
          ]}
        />
      </View>
      <View style={styles.sky}>
        {bubbles.map((b) => (
          <Bubble
            key={b.id}
            color={b.color.color}
            name={b.color.name}
            x={b.x}
            delay={b.delay}
            onPress={() => pop(b.color.name)}
          />
        ))}
      </View>
      <Text variant="caption" center>
        Pop the {palette.target.name} bubbles!
      </Text>
    </Frame>
  );
}

const styles = StyleSheet.create({
  meter: { height: 20, borderRadius: 10, backgroundColor: colors.border, overflow: 'hidden' },
  fill: { height: '100%' },
  sky: { height: 320, borderRadius: 24, backgroundColor: '#E8F6FD', overflow: 'hidden' },
  bubbleWrap: { position: 'absolute', top: 0, padding: spacing.xs },
  bubble: { width: 96, height: 96, borderRadius: 48, borderWidth: 4, borderColor: colors.ink },
});
