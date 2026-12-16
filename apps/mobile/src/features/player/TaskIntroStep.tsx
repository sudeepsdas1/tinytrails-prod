import type { Topic } from '@tinytrails/content';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { ContentImage } from '@/components/ContentImage';
import { Button, Card, Text } from '@/components/ui';
import { colors, spacing } from '@/theme/tokens';
import { goalOf, ON_SCREEN } from './taskGuide';

/** Introduces one task before it starts: what it is, what the child does and what it builds. */
export function TaskIntroStep({
  topic,
  number,
  total,
  voice,
  say,
  onNext,
}: {
  topic: Topic;
  number: number;
  total: number;
  voice: string;
  say: (t: string) => void;
  onNext: () => void;
}) {
  useEffect(() => say(voice), [say, voice]);
  return (
    <View style={styles.root}>
      <Text variant="caption" color={colors.textSecondary} center>
        Task {number} of {total}
      </Text>
      <Text variant="title" center accessibilityRole="header">
        {topic.activity}
      </Text>
      <Text variant="heading" center>
        {topic.topic}
      </Text>
      <View style={styles.pictures}>
        {topic.content.slice(0, 4).map((item) => (
          <ContentImage key={item.label} image={item.image} label={item.label} size={110} />
        ))}
      </View>
      <Button label="Let's play" onPress={onNext} />
      <Card tone="peach" style={styles.card}>
        <Text variant="caption" color={colors.textSecondary}>
          For the grown-up
        </Text>
        <Text variant="bodyStrong">What to do</Text>
        <Text variant="body">{ON_SCREEN[topic.component]}</Text>
        {topic.examples.length > 0 ? (
          <>
            <Text variant="bodyStrong">Words to say together</Text>
            <Text variant="body">{topic.examples.join(', ')}</Text>
          </>
        ) : null}
        <Text variant="bodyStrong">What it builds</Text>
        <Text variant="body">{goalOf(topic)}</Text>
        <Text variant="caption" color={colors.textSecondary}>
          About {topic.minutes} minutes
        </Text>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.lg, alignItems: 'stretch' },
  pictures: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'center' },
  card: { gap: spacing.sm },
});
