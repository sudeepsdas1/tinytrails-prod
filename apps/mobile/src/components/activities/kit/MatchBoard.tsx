import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Text } from '@/components/ui';
import type { ActivityProps } from '../types';
import { Frame, grid } from './Frame';
import { useFeedback, useLater, useSayOnShow } from './hooks';
import { itemsOf, rng, shuffled, type Item } from './items';
import { num } from './params';
import { Tile } from './Tile';

/**
 * Match each picture to its outline (shadow). The child taps a picture, then its outline; this is
 * the tap-to-place version of dragging, which suits ages 2 to 4 (BUILD_SPEC allows it).
 */
export function MatchBoard({
  topic,
  say,
  line,
  onDone,
  count,
}: ActivityProps & { count?: number }) {
  const all = useMemo(() => itemsOf(topic), [topic]);
  const n = Math.max(2, Math.min(count ?? num(topic.params, 'items', 3), all.length || 2));
  const pieces = useMemo(() => all.slice(0, n), [all, n]);
  const slots = useMemo(() => shuffled(pieces, rng(`${topic.id}-slots`)), [pieces, topic.id]);
  const tray = useMemo(() => shuffled(pieces, rng(`${topic.id}-tray`)), [pieces, topic.id]);
  const [picked, setPicked] = useState<Item | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [wrong, setWrong] = useState<Record<string, number>>({});
  const [missed, setMissed] = useState<string[]>([]);
  const { praise, retry } = useFeedback({ say, line, topic });
  const later = useLater();
  const prompt = line(topic.voice.prompt ?? 'Where does this one go?');
  useSayOnShow(say, prompt);

  const placeAt = (slot: Item) => {
    if (!picked || done.includes(slot.label)) return;
    if (picked.label === slot.label) {
      const next = [...done, slot.label];
      setDone(next);
      setPicked(null);
      praise();
      if (next.length === pieces.length) later(() => onDone({ missedItems: missed }), 1000);
    } else {
      retry();
      setWrong((w) => ({ ...w, [slot.label]: (w[slot.label] ?? 0) + 1 }));
      setMissed((m) => (m.includes(picked.label) ? m : [...m, picked.label]));
    }
  };

  return (
    <Frame caption={prompt} onReplay={() => say(prompt)}>
      <Text variant="caption" center>
        Tap a picture, then tap where it goes.
      </Text>
      <View style={grid.wrap}>
        {slots.map((s) => (
          <Tile
            key={`slot-${s.label}`}
            item={s}
            size={110}
            silhouette={!done.includes(s.label)}
            state={done.includes(s.label) ? 'right' : 'idle'}
            wrongTick={wrong[s.label] ?? 0}
            onPress={() => placeAt(s)}
            accessibilityLabel={`Place here: outline ${slots.indexOf(s) + 1}`}
          />
        ))}
      </View>
      <View style={grid.wrap}>
        {tray
          .filter((t) => !done.includes(t.label))
          .map((t) => (
            <Tile
              key={`tray-${t.label}`}
              item={t}
              size={110}
              state={picked?.label === t.label ? 'selected' : 'idle'}
              onPress={() => {
                setPicked(t);
                say(t.label);
              }}
            />
          ))}
      </View>
    </Frame>
  );
}
