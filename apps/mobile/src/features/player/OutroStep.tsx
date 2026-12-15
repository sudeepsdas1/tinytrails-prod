import { Illustration } from '@tinytrails/art';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Card, Text } from '@/components/ui';
import { colors, spacing } from '@/theme/tokens';

export function OutroStep({
  buddy,
  text,
  stars,
  streak,
  summary,
  say,
  onFinish,
}: {
  buddy: string;
  text: string;
  stars: number;
  streak: number;
  summary: string;
  say: (t: string) => void;
  onFinish: () => void;
}) {
  useEffect(() => say(text), [say, text]);
  return (
    <View style={styles.root}>
      <Illustration slug={`buddy_${buddy}`} size={180} />
      <View style={styles.row} accessibilityLabel={`${stars} stars`}>
        {Array.from({ length: stars }, (_, i) => (
          <Illustration key={i} slug="star" size={88} />
        ))}
      </View>
      <View style={styles.row} accessibilityLabel={`${streak} day streak`}>
        <Illustration slug="flame" size={48} />
        <Text variant="heading">{streak} day streak</Text>
      </View>
      <Card tone="peach">
        <Text variant="caption" color={colors.textSecondary}>
          For the grown-up
        </Text>
        <Text variant="body">{summary}</Text>
      </Card>
      <Button label="Back to the trail" onPress={onFinish} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.lg, alignItems: 'stretch' },
  row: { flexDirection: 'row', gap: spacing.md, justifyContent: 'center', alignItems: 'center' },
});
