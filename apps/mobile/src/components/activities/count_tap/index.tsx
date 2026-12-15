import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Button, Text } from '@/components/ui';
import { Frame, grid } from '../kit/Frame';
import { useFeedback, useLater, useSayOnShow } from '../kit/hooks';
import { slugify, type Item } from '../kit/items';
import { numberWord } from '../kit/numbers';
import { NumberPad } from '../kit/NumberPad';
import { levelOf, num, str } from '../kit/params';
import { Tile } from '../kit/Tile';
import type { ActivityProps } from '../types';

/** Tap each object; the voice counts one, two, three. Age 3 then taps the number. */
export function CountTap({ topic, say, line, onDone }: ActivityProps) {
  const rounds = Math.max(1, num(topic.params, 'rounds', 2));
  const maxCount = Math.max(1, num(topic.params, 'maxCount', 3));
  const objectName = str(topic.params, 'object', 'things');
  const item: Item = { label: objectName, image: `img/${slugify(objectName)}.jpg` };
  const askNumber = levelOf(topic) === 2;
  const { praise } = useFeedback({ say, line, topic });
  const later = useLater();

  const counts = useMemo(
    () =>
      Array.from({ length: rounds }, (_, i) =>
        Math.max(1, Math.min(maxCount, i + 1 + (maxCount > rounds ? maxCount - rounds : 0))),
      ),
    [rounds, maxCount],
  );
  const [round, setRound] = useState(0);
  const [tapped, setTapped] = useState<boolean[]>([]);
  const [asking, setAsking] = useState(false);
  const total = counts[round] ?? 1;
  const taps = tapped.filter(Boolean).length;
  const intro = round === 0 ? line(topic.voice.intro) : `Let's count the ${objectName}.`;
  useSayOnShow(say, intro);

  const finishRound = () => {
    praise();
    later(() => {
      if (round + 1 >= rounds) onDone();
      else {
        setRound(round + 1);
        setTapped([]);
        setAsking(false);
      }
    }, 1200);
  };

  const tap = (i: number) => {
    if (tapped[i] || asking) return;
    const next = [...tapped];
    next[i] = true;
    setTapped(next);
    const n = next.filter(Boolean).length;
    say(numberWord(n));
    if (n === total) {
      later(() => {
        say(`${numberWord(total)} ${objectName}!`);
        if (askNumber) setAsking(true);
        else finishRound();
      }, 900);
    }
  };

  const options = Array.from(new Set([total, Math.max(1, total - 1), total + 1])).sort(
    (a, b) => a - b,
  );
  return (
    <Frame caption={`${intro} (${taps} of ${total})`} onReplay={() => say(intro)}>
      <View style={grid.wrap}>
        {Array.from({ length: total }, (_, i) => (
          <Tile
            key={`${round}-${i}`}
            item={item}
            size={100}
            state={tapped[i] ? 'right' : 'idle'}
            onPress={() => tap(i)}
            accessibilityLabel={`${objectName} ${i + 1}`}
          />
        ))}
      </View>
      {asking ? (
        <View style={{ gap: 16 }}>
          <Text variant="heading" center>
            How many?
          </Text>
          <NumberPad
            options={options}
            onPick={(n) => {
              if (n === total) finishRound();
              else say(line('@retry'));
            }}
          />
        </View>
      ) : (
        <Button label="Skip" variant="ghost" onPress={() => onDone()} />
      )}
    </Frame>
  );
}
