import { useMemo, useState } from 'react';
import { Animated, View } from 'react-native';
import { Button } from '@/components/ui';
import { Frame } from '../kit/Frame';
import { useBounce, useSayOnShow } from '../kit/hooks';
import { itemsOf } from '../kit/items';
import { Tile } from '../kit/Tile';
import type { ActivityProps } from '../types';

/** One picture at a time. Tapping says its name. Next appears once the name has been heard. */
export function TapReveal({ topic, say, line, onDone }: ActivityProps) {
  const items = useMemo(() => itemsOf(topic), [topic]);
  const [index, setIndex] = useState(0);
  const [heard, setHeard] = useState(false);
  const { style, bounce } = useBounce();
  const item = items[index];
  const lineFor = (label: string) =>
    line(topic.voice.perItem?.[label] ?? `This is ${label}.`, { item: label });
  const text = item ? lineFor(item.label) : '';
  useSayOnShow(say, text);
  if (!item) return null;
  const last = index === items.length - 1;
  return (
    <Frame caption={text} onReplay={() => say(text)}>
      <View style={{ alignItems: 'center' }}>
        <Animated.View style={style}>
          <Tile
            key={item.label}
            item={item}
            size={260}
            showLabel
            onPress={() => {
              setHeard(true);
              bounce();
              say(text);
            }}
          />
        </Animated.View>
      </View>
      <Button
        label={last ? 'All done' : 'Next one'}
        onPress={() => {
          if (last) onDone();
          else {
            setIndex(index + 1);
            setHeard(false);
          }
        }}
        accessibilityHint={heard ? undefined : 'Tap the picture first to hear it'}
      />
    </Frame>
  );
}
