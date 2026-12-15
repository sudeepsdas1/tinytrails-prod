import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Button, Card, Text } from '@/components/ui';
import { colors, radius, spacing, touch } from '@/theme/tokens';
import { Frame } from '../kit/Frame';
import { useFeedback, useLater, useSayOnShow } from '../kit/hooks';
import { num } from '../kit/params';
import type { ActivityProps } from '../types';

const DOT_COLOURS = [colors.pink, colors.sky, colors.yellow, colors.mint, colors.lavender];
const DOTS = 4;

/** Finger practice: tap the glowing dots in order, a few rounds. Then a prompt to try it with real objects. */
export function FineMotorGame({ topic, say, line, onDone }: ActivityProps) {
  const rounds = Math.max(1, num(topic.params, 'rounds', 3));
  const [round, setRound] = useState(0);
  const [next, setNext] = useState(0);
  const [practice, setPractice] = useState(false);
  const { praise } = useFeedback({ say, line, topic });
  const later = useLater();
  const prompt = practice
    ? `Now try it for real: ${topic.topic}.`
    : line(topic.voice.prompt ?? 'Use your fingers!');
  useSayOnShow(say, prompt);

  const tap = (i: number) => {
    if (i !== next) return;
    if (i + 1 >= DOTS) {
      setNext(DOTS);
      praise();
      later(() => {
        if (round + 1 >= rounds) setPractice(true);
        else {
          setRound(round + 1);
          setNext(0);
        }
      }, 800);
    } else setNext(i + 1);
  };

  if (practice) {
    return (
      <Frame caption={prompt} onReplay={() => say(prompt)}>
        <Card tone="lavender">
          <Text variant="caption">For the grown-up</Text>
          <Text variant="heading">{topic.topic}</Text>
          <Text variant="body">
            Try this with real objects for about a minute. {topic.howItWorks}
          </Text>
        </Card>
        <Button label="We did it" onPress={() => onDone()} />
        <Button label="Later" variant="secondary" onPress={() => onDone()} />
      </Frame>
    );
  }
  return (
    <Frame caption={prompt} onReplay={() => say(prompt)}>
      <View style={styles.row}>
        {Array.from({ length: DOTS }, (_, i) => (
          <Pressable
            key={`${round}-${i}`}
            accessibilityRole="button"
            accessibilityLabel={`Dot ${i + 1}`}
            onPress={() => tap(i)}
            style={[
              styles.dot,
              { backgroundColor: DOT_COLOURS[i % DOT_COLOURS.length] },
              i === next && styles.glow,
              i < next && styles.done,
            ]}
          >
            <Text variant="heading">{i + 1}</Text>
          </Pressable>
        ))}
      </View>
      <Text variant="caption" center>
        Round {round + 1} of {rounds}. Tap the glowing dot.
      </Text>
    </Frame>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg, justifyContent: 'center' },
  dot: {
    width: touch.child + 16,
    height: touch.child + 16,
    borderRadius: radius.pill,
    borderWidth: 4,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: { borderColor: colors.primary, borderWidth: 8 },
  done: { opacity: 0.4 },
});
