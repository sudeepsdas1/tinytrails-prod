import { View } from 'react-native';
import { ContentImage } from '@/components/ContentImage';
import { Button } from '@/components/ui';
import { Frame, grid } from '../kit/Frame';
import { useSayOnShow } from '../kit/hooks';
import { itemsOf } from '../kit/items';
import type { ActivityProps } from '../types';

/** Revision: one or two pictures from an earlier topic and one prompt. Always succeeds; never a test. */
export function QuickRecall({ topic, say, line, onDone }: ActivityProps) {
  const r = topic.revisionFirst;
  const items = r.type === 'quick_recall' ? r.items : itemsOf(topic).slice(0, 2);
  const voice = line(r.voice);
  useSayOnShow(say, voice);
  return (
    <Frame caption={line(r.prompt)} onReplay={() => say(voice)}>
      <View style={grid.wrap}>
        {items.map((i) => (
          <ContentImage key={i.label} image={i.image} label={i.label} size={170} />
        ))}
      </View>
      <Button label="Next" onPress={() => onDone()} />
    </Frame>
  );
}
