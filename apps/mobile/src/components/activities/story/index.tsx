import { Illustration } from '@tinytrails/art';
import { useState } from 'react';
import { View } from 'react-native';
import { Button, Card, Text } from '@/components/ui';
import { colors } from '@/theme/tokens';
import { Frame } from '../kit/Frame';
import { useSayOnShow } from '../kit/hooks';
import { num, str } from '../kit/params';
import type { ActivityProps } from '../types';

/**
 * Narrated picture story. The curriculum lists story titles and panel counts but the story text is
 * not written yet (BUILD_SPEC "Known gaps"), so each page says so and the grown-up tells it.
 * When story text is added it plugs in through `storyLines`.
 */
export function storyLines(_storyId: string): string[] | null {
  return null;
}

export function Story({ topic, childName, say, line, onDone }: ActivityProps) {
  const panels = Math.max(1, num(topic.params, 'panels', 3));
  const lines = storyLines(str(topic.params, 'storyId'));
  const [page, setPage] = useState(0);
  const text = lines?.[page]
    ? line(lines[page] as string)
    : page === 0
      ? line(topic.voice.intro)
      : `${topic.topic.replace(/^Story: /, '')}. Page ${page + 1}.`;
  useSayOnShow(say, text);
  const last = page === panels - 1;
  return (
    <Frame caption={text} onReplay={() => say(text)}>
      <View style={{ alignItems: 'center', gap: 16 }}>
        <Illustration slug="buddy_owl" size={200} label={topic.topic} />
        <Text variant="heading" center>
          {topic.topic}
        </Text>
        {!lines ? (
          <Card tone="peach">
            <Text variant="caption" color={colors.textSecondary} center>
              The words for this story are still being written. For now, grown-up, tell it in your
              own words to {childName}.
            </Text>
          </Card>
        ) : null}
      </View>
      <Button
        label={last ? 'The end' : 'Turn the page'}
        onPress={() => (last ? onDone() : setPage(page + 1))}
      />
    </Frame>
  );
}
