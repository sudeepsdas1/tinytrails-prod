import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui';
import { colors, radius, spacing, touch } from '@/theme/tokens';
import { Frame, grid } from '../kit/Frame';
import { SHAPE_ITEMS } from '../kit/fallback';
import { useFeedback, useLater, useSayOnShow } from '../kit/hooks';
import { itemsOf, rng, shuffled } from '../kit/items';
import { num } from '../kit/params';
import { Tile } from '../kit/Tile';
import type { ActivityProps } from '../types';

/** "What comes next?" A short AB pattern train with a gap; the child picks the picture that fits. */
export function PatternNext({
  topic,
  say,
  line,
  onDone,
  rounds: roundsOverride,
}: ActivityProps & { rounds?: number }) {
  const cards = Math.max(2, num(topic.params, 'cards', 3));
  const rounds = roundsOverride ?? Math.max(2, num(topic.params, 'rounds', 3));
  const pool = useMemo(() => {
    const own = itemsOf(topic);
    return own.length >= 2 ? own : SHAPE_ITEMS;
  }, [topic]);
  const plan = useMemo(() => {
    const random = rng(topic.id);
    return Array.from({ length: rounds }, () => {
      const [a, b] = shuffled(pool, random);
      const unit = [a ?? SHAPE_ITEMS[0], b ?? SHAPE_ITEMS[1]] as [
        (typeof pool)[number],
        (typeof pool)[number],
      ];
      const shown = Array.from({ length: cards }, (_, i) => unit[i % 2] as (typeof pool)[number]);
      const answer = unit[cards % 2] as (typeof pool)[number];
      return { shown, answer, options: shuffled(unit, random) };
    });
  }, [pool, rounds, cards, topic.id]);
  const [round, setRound] = useState(0);
  const [found, setFound] = useState(false);
  const [wrong, setWrong] = useState<Record<string, number>>({});
  const { praise, retry } = useFeedback({ say, line, topic });
  const later = useLater();
  const prompt = line(topic.voice.prompt ?? 'What comes next?');
  useSayOnShow(say, prompt);
  const current = plan[round];
  if (!current) return null;
  return (
    <Frame caption={prompt} onReplay={() => say(prompt)}>
      <View style={styles.train}>
        {current.shown.map((it, i) => (
          <Tile key={`${round}-${i}`} item={it} size={92} />
        ))}
        <View style={[styles.gap, found && styles.filled]} accessibilityLabel="The missing one">
          {found ? <Tile item={current.answer} size={92} /> : <Text variant="display">?</Text>}
        </View>
      </View>
      <View style={grid.wrap}>
        {current.options.map((o) => (
          <Tile
            key={`${round}-opt-${o.label}`}
            item={o}
            size={120}
            wrongTick={wrong[o.label] ?? 0}
            onPress={() => {
              if (found) return;
              if (o.label === current.answer.label) {
                setFound(true);
                praise();
                later(() => {
                  if (round + 1 >= rounds) onDone();
                  else {
                    setRound(round + 1);
                    setFound(false);
                  }
                }, 1200);
              } else {
                retry();
                setWrong((w) => ({ ...w, [o.label]: (w[o.label] ?? 0) + 1 }));
              }
            }}
          />
        ))}
      </View>
    </Frame>
  );
}

const styles = StyleSheet.create({
  train: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gap: {
    width: touch.child + 8,
    height: touch.child + 8,
    borderRadius: radius.lg,
    borderWidth: 4,
    borderStyle: 'dashed',
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filled: { borderStyle: 'solid', borderColor: colors.success },
});
