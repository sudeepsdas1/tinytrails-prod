import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Button, Text } from '@/components/ui';
import { Frame, grid } from '../kit/Frame';
import { useFeedback, useLater, useSayOnShow } from '../kit/hooks';
import { itemsOf } from '../kit/items';
import { num } from '../kit/params';
import { Tile } from '../kit/Tile';
import type { ActivityProps } from '../types';

/**
 * Sort items into baskets by tapping the picture, then a basket. The curriculum does not say which
 * item belongs in which basket (see docs/known-issues.md), so every placement is accepted:
 * nothing can go wrong, and the grown-up talks about why.
 */
export function DragSort({ topic, say, line, onDone }: ActivityProps) {
  const items = useMemo(
    () => itemsOf(topic).slice(0, Math.max(1, num(topic.params, 'items', 3))),
    [topic],
  );
  const baskets = Math.max(2, num(topic.params, 'groups', 2));
  const [index, setIndex] = useState(0);
  const [placed, setPlaced] = useState<Record<number, number>>({});
  const { praise } = useFeedback({ say, line, topic });
  const later = useLater();
  const item = items[index];
  const prompt = line(topic.voice.prompt ?? 'Where does this one go?');
  useSayOnShow(say, prompt);
  if (!item) return null;

  const place = (b: number) => {
    setPlaced((p) => ({ ...p, [index]: b }));
    praise();
    later(() => (index + 1 >= items.length ? onDone() : setIndex(index + 1)), 900);
  };
  return (
    <Frame caption={prompt} onReplay={() => say(prompt)}>
      <View style={{ alignItems: 'center' }}>
        <Tile key={index} item={item} size={200} showLabel />
      </View>
      <View style={grid.wrap}>
        {Array.from({ length: baskets }, (_, b) => (
          <View key={b} style={{ alignItems: 'center', gap: 8 }}>
            <Button
              label={b === 0 ? 'Basket 1' : `Basket ${b + 1}`}
              variant="secondary"
              onPress={() => place(b)}
              disabled={placed[index] !== undefined}
            />
            <Text variant="caption">
              {Object.values(placed).filter((x) => x === b).length} inside
            </Text>
          </View>
        ))}
      </View>
    </Frame>
  );
}
