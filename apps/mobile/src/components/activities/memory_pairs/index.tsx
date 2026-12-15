import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Illustration } from '@tinytrails/art';
import { ContentImage } from '@/components/ContentImage';
import { colors, radius, spacing, touch } from '@/theme/tokens';
import { Frame, grid } from '../kit/Frame';
import { useFeedback, useLater, useSayOnShow } from '../kit/hooks';
import { itemsOf, rng, shuffled } from '../kit/items';
import { num } from '../kit/params';
import type { ActivityProps } from '../types';

/** Cards show for 2 seconds, then flip. Find the pairs. A miss just flips back after a second. */
export function MemoryPairs({
  topic,
  say,
  line,
  onDone,
  pairs: pairsOverride,
}: ActivityProps & { pairs?: number }) {
  const items = useMemo(() => itemsOf(topic), [topic]);
  const pairCount = Math.max(
    2,
    Math.min(pairsOverride ?? num(topic.params, 'pairs', 2), items.length || 2),
  );
  const cards = useMemo(() => {
    const chosen = items.slice(0, pairCount);
    return shuffled(
      chosen.flatMap((it) => [
        { id: `${it.label}-a`, item: it },
        { id: `${it.label}-b`, item: it },
      ]),
      rng(topic.id),
    );
  }, [items, pairCount, topic.id]);
  const [peek, setPeek] = useState(true);
  const [open, setOpen] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const { praise } = useFeedback({ say, line, topic });
  const later = useLater();
  const prompt = line(topic.voice.prompt ?? 'Find two the same!');
  useSayOnShow(say, prompt);
  useEffect(() => {
    const id = setTimeout(() => setPeek(false), 2000);
    return () => clearTimeout(id);
  }, []);

  const flip = (id: string) => {
    if (peek || open.includes(id) || matched.includes(id) || open.length >= 2) return;
    const next = [...open, id];
    setOpen(next);
    if (next.length === 2) {
      const [a, b] = next.map((x) => cards.find((c) => c.id === x)?.item.label);
      if (a === b) {
        later(() => {
          const all = [...matched, ...next];
          setMatched(all);
          setOpen([]);
          praise();
          if (all.length === cards.length) later(() => onDone(), 900);
        }, 500);
      } else later(() => setOpen([]), 1000);
    }
  };

  return (
    <Frame caption={prompt} onReplay={() => say(prompt)}>
      <View style={grid.wrap}>
        {cards.map((c) => {
          const faceUp = peek || open.includes(c.id) || matched.includes(c.id);
          return (
            <Pressable
              key={c.id}
              accessibilityRole="button"
              accessibilityLabel={faceUp ? c.item.label : 'Hidden card'}
              onPress={() => flip(c.id)}
              style={[styles.card, faceUp ? styles.up : styles.down]}
            >
              {faceUp ? (
                <ContentImage image={c.item.image} label={c.item.label} size={96} />
              ) : (
                <Illustration slug="star" size={56} />
              )}
            </Pressable>
          );
        })}
      </View>
    </Frame>
  );
}

const styles = StyleSheet.create({
  card: {
    width: touch.child + 28,
    height: touch.child + 28,
    borderRadius: radius.lg,
    borderWidth: 4,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    margin: spacing.xs,
  },
  up: { backgroundColor: colors.surface },
  down: { backgroundColor: colors.lavender },
});
