import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { Button, Text } from '@/components/ui';
import { Frame } from '../kit/Frame';
import { useFeedback, useLater, useSayOnShow } from '../kit/hooks';
import { itemsOf } from '../kit/items';
import { num } from '../kit/params';
import { Tile } from '../kit/Tile';
import type { ActivityProps } from '../types';

/**
 * The child names the picture. There is no microphone yet (it needs a recording or speech library,
 * listed for approval in docs/known-issues.md), so a grown-up taps "I said it!" and any attempt is
 * praised. If nothing happens within the listening time the voice says the word and asks them to
 * copy it.
 */
export function VoiceAnswer({ topic, say, line, onDone }: ActivityProps) {
  const items = useMemo(
    () => itemsOf(topic).slice(0, Math.max(1, num(topic.params, 'pictures', 3))),
    [topic],
  );
  const listen = Math.max(2, num(topic.params, 'listenSeconds', 6));
  const [index, setIndex] = useState(0);
  const [modelledAt, setModelledAt] = useState(-1);
  const { praise } = useFeedback({ say, line, topic });
  const later = useLater();
  const item = items[index];
  const ask = item ? line(topic.voice.prompt ?? 'What is this?', { item: item.label }) : '';
  const model = item
    ? line(topic.voice.model ?? 'This is {item}. Can you say {item}?', { item: item.label })
    : '';
  useSayOnShow(say, ask);

  const modelled = modelledAt === index;
  useEffect(() => {
    const id = setTimeout(() => {
      setModelledAt(index);
      say(model);
    }, listen * 1000);
    return () => clearTimeout(id);
  }, [index, listen, model, say]);

  if (!item) return null;
  return (
    <Frame caption={modelled ? model : ask} onReplay={() => say(modelled ? model : ask)}>
      <View style={{ alignItems: 'center' }}>
        <Tile key={item.label} item={item} size={240} />
      </View>
      <Text variant="caption" center>
        Picture {index + 1} of {items.length}
      </Text>
      <Button
        label="I said it!"
        onPress={() => {
          praise();
          later(() => (index + 1 >= items.length ? onDone() : setIndex(index + 1)), 900);
        }}
      />
    </Frame>
  );
}
