import { Illustration } from '@tinytrails/art';
import type { Day } from '@tinytrails/content';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Card, Text } from '@/components/ui';
import { colors, spacing } from '@/theme/tokens';
import { ParentStrip } from './ParentStrip';
import { goalOf } from './taskGuide';

export function IntroStep({
  buddy,
  title,
  day,
  text,
  say,
  onNext,
}: {
  buddy: string;
  title: string;
  day: Day;
  text: string;
  say: (t: string) => void;
  onNext: () => void;
}) {
  useEffect(() => say(text), [say, text]);
  return (
    <View style={styles.root}>
      <Illustration slug={`buddy_${buddy}`} size={220} />
      <Text variant="title" center accessibilityRole="header">
        {title}
      </Text>
      <ParentStrip text={text} />
      <Button label="Let's go!" onPress={onNext} />
      <Card style={styles.plan}>
        <Text variant="caption" color={colors.textSecondary}>
          For the grown-up
        </Text>
        <Text variant="heading">Today&apos;s plan, about {day.minutes} minutes</Text>
        <Text variant="body" color={colors.textSecondary}>
          Theme: {day.theme}
        </Text>
        {day.topics.map((t, i) => (
          <View key={t.id}>
            <Text variant="bodyStrong">
              {i + 1}. {t.activity}
              {t.mode === 'with_parent' ? ' (together)' : ''}
            </Text>
            <Text variant="body">{t.topic}</Text>
            <Text variant="caption" color={colors.textSecondary}>
              {goalOf(t)}, about {t.minutes} minutes
            </Text>
          </View>
        ))}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.xl, alignItems: 'stretch' },
  plan: { gap: spacing.md },
});
