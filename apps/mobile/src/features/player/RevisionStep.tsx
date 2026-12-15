import type { Topic } from '@tinytrails/content';
import { Illustration } from '@tinytrails/art';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { ContentImage } from '@/components/ContentImage';
import { Button, Text } from '@/components/ui';
import { spacing } from '@/theme/tokens';
import { ParentStrip } from './ParentStrip';

/** Revision before each topic (about 60 s in the spec). It always succeeds: a memory boost, never a test. */
export function RevisionStep({
  revision,
  buddy,
  voice,
  prompt,
  say,
  onNext,
}: {
  revision: Topic['revisionFirst'];
  buddy: string;
  voice: string;
  prompt: string;
  say: (t: string) => void;
  onNext: () => void;
}) {
  useEffect(() => say(voice), [say, voice]);
  return (
    <View style={styles.root}>
      {revision.type === 'quick_recall' ? (
        <>
          <Text variant="heading" center>
            Let&apos;s remember!
          </Text>
          <View style={styles.pictures}>
            {revision.items.map((item) => (
              <ContentImage key={item.label} image={item.image} label={item.label} size={170} />
            ))}
          </View>
        </>
      ) : (
        <View style={styles.pictures}>
          <Illustration slug={`buddy_${buddy}`} size={200} />
        </View>
      )}
      <ParentStrip text={prompt} />
      <Button label="Next" onPress={onNext} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.xl, alignItems: 'stretch' },
  pictures: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg, justifyContent: 'center' },
});
