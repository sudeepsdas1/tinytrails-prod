import { Illustration } from '@tinytrails/art';
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Button, Text } from '@/components/ui';
import { Frame, grid } from '../kit/Frame';
import { SHAPE_ITEMS } from '../kit/fallback';
import { useSayOnShow } from '../kit/hooks';
import { itemsOf } from '../kit/items';
import { Tile } from '../kit/Tile';
import type { ActivityProps } from '../types';

/**
 * A simple pretend scene: tap props and the voice answers. The curriculum has no scene scripts yet
 * (plan question Q6), so the replies are short and generic. It can finish after 6 taps.
 */
export function PretendScene({ topic, say, line, onDone }: ActivityProps) {
  const own = useMemo(() => itemsOf(topic), [topic]);
  const props = own.length >= 2 ? own : SHAPE_ITEMS;
  const [taps, setTaps] = useState(0);
  const prompt = line(topic.voice.intro);
  useSayOnShow(say, prompt);
  return (
    <Frame caption={prompt} onReplay={() => say(prompt)}>
      <View style={{ alignItems: 'center', gap: 8 }}>
        <Illustration slug="buddy_bunny" size={140} />
        <Text variant="heading" center>
          {topic.topic}
        </Text>
      </View>
      <View style={grid.wrap}>
        {props.slice(0, 4).map((p) => (
          <Tile
            key={p.label}
            item={p}
            size={110}
            showLabel
            onPress={() => {
              setTaps((t) => t + 1);
              say(`Oh, ${p.label}! ${line('@praise')}`);
            }}
          />
        ))}
      </View>
      <Button
        label={taps >= 6 ? 'All done' : 'Finish'}
        variant={taps >= 6 ? 'primary' : 'ghost'}
        onPress={() => onDone()}
      />
    </Frame>
  );
}
