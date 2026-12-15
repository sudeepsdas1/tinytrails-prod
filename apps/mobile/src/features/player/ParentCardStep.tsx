import type { ParentCard } from '@tinytrails/content';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Card, Text } from '@/components/ui';
import { colors, spacing } from '@/theme/tokens';

export type ParentCardOutcome = 'done' | 'later';

export function formatElapsed(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/**
 * A card for the grown-up: steps, why it matters, and a count-up timer. It stays until the
 * grown-up taps a button. "Later" still counts, so families are never punished for skipping.
 */
export function ParentCardStep({
  card,
  say,
  spokenText,
  onFinish,
}: {
  card: ParentCard;
  say: (t: string) => void;
  spokenText: string;
  onFinish: (outcome: ParentCardOutcome) => void;
}) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => say(spokenText), [say, spokenText]);
  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <View style={styles.root}>
      <Card tone="lavender" style={styles.card}>
        <Text variant="caption" color={colors.textSecondary}>
          For the grown-up
        </Text>
        <Text variant="title" accessibilityRole="header">
          {card.title}
        </Text>
        {card.offScreen ? (
          <Text variant="bodyStrong">
            This one is off the screen. Put the phone down and do it together.
          </Text>
        ) : null}
        {card.do.map((step, i) => (
          <Text key={step} variant="body">
            {i + 1}. {step}
          </Text>
        ))}
        <Text variant="body" color={colors.textSecondary}>
          Why it helps: {card.why}
        </Text>
        <Text variant="heading" center accessibilityLabel={`Time so far ${formatElapsed(seconds)}`}>
          {formatElapsed(seconds)}
        </Text>
      </Card>
      <Button label="We did it" onPress={() => onFinish('done')} />
      <Button label="Later" variant="secondary" onPress={() => onFinish('later')} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.lg, alignItems: 'stretch' },
  card: { gap: spacing.md },
});
