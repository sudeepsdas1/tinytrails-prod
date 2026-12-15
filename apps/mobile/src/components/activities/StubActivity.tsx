import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { ContentImage } from '@/components/ContentImage';
import { Button, Card, Text } from '@/components/ui';
import { colors, spacing } from '@/theme/tokens';
import type { ActivityProps } from './types';

/**
 * Stands in for any activity component that is not built yet, so a whole day can still be played
 * end to end. Shows the topic, its pictures and a Next button.
 */
export function StubActivity({ topic, say, line, onDone }: ActivityProps) {
  const intro = line(topic.voice.intro);
  useEffect(() => say(intro), [say, intro]);

  return (
    <View style={styles.root}>
      <Text variant="title" center accessibilityRole="header">
        {topic.topic}
      </Text>
      <View style={styles.pictures}>
        {topic.content.slice(0, 4).map((item) => (
          <ContentImage key={item.label} image={item.image} label={item.label} size={120} />
        ))}
      </View>
      <Card tone="peach">
        <Text variant="caption" color={colors.textSecondary} center>
          Preview: the &quot;{topic.component}&quot; activity is coming soon.
        </Text>
      </Card>
      <Button label="Next" onPress={() => onDone()} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.xl, alignItems: 'stretch' },
  pictures: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'center' },
});
