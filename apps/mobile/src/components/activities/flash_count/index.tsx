import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { Button, Text } from '@/components/ui';
import { Frame, grid } from '../kit/Frame';
import { useFeedback, useLater, useSayOnShow } from '../kit/hooks';
import { itemsOf } from '../kit/items';
import { numberWord } from '../kit/numbers';
import { NumberPad } from '../kit/NumberPad';
import { num } from '../kit/params';
import { Tile } from '../kit/Tile';
import type { ActivityProps } from '../types';

/** A small group shows for a moment, then hides. The child says how many (subitising). Never over 3 at age 2. */
export function FlashCount({ topic, say, line, onDone }: ActivityProps) {
  const rounds = Math.max(1, num(topic.params, 'rounds', 4));
  const maxCount = Math.max(1, num(topic.params, 'maxCount', 3));
  const flashMs = Math.max(500, num(topic.params, 'flashSeconds', 2) * 1000);
  const items = useMemo(() => itemsOf(topic), [topic]);
  const { praise, retry } = useFeedback({ say, line, topic });
  const later = useLater();
  const [round, setRound] = useState(0);
  const [visible, setVisible] = useState(true);
  const [revealed, setRevealed] = useState(false);
  const count = (round % maxCount) + 1;
  const item = items[round % Math.max(items.length, 1)] ?? {
    label: 'dots',
    image: 'img/circle.jpg',
  };
  const prompt = line(topic.voice.prompt ?? 'How many did you see?');
  useSayOnShow(say, visible ? 'Look!' : prompt);

  useEffect(() => {
    const id = setTimeout(() => setVisible(false), flashMs);
    return () => clearTimeout(id);
  }, [round, flashMs]);

  return (
    <Frame caption={visible ? 'Look!' : prompt} onReplay={() => say(prompt)}>
      <View style={[grid.wrap, { minHeight: 150 }]}>
        {visible || revealed
          ? Array.from({ length: count }, (_, i) => <Tile key={i} item={item} size={100} />)
          : null}
      </View>
      {!visible ? (
        <View style={{ gap: 16 }}>
          <Text variant="heading" center>
            How many did you see?
          </Text>
          <NumberPad
            options={Array.from({ length: Math.max(3, maxCount) }, (_, i) => i + 1).slice(0, 3)}
            onPick={(n) => {
              if (n === count) {
                setRevealed(true);
                say(`${numberWord(count)}!`);
                praise();
                later(() => {
                  if (round + 1 >= rounds) onDone();
                  else {
                    setRound(round + 1);
                    setVisible(true);
                    setRevealed(false);
                  }
                }, 1400);
              } else {
                retry();
                setRevealed(true);
                later(() => setRevealed(false), 1200);
              }
            }}
          />
        </View>
      ) : null}
      <Button label="Skip" variant="ghost" onPress={() => onDone()} />
    </Frame>
  );
}
