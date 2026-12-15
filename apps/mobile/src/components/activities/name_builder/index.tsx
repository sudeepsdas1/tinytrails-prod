import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui';
import { colors, radius, spacing, touch } from '@/theme/tokens';
import { Frame } from '../kit/Frame';
import { useFeedback, useLater, useSayOnShow } from '../kit/hooks';
import { rng, shuffled } from '../kit/items';
import type { ActivityProps } from '../types';

/** The letters of the child's name are mixed up; tap them into order. The voice says each letter. */
export function NameBuilder({ topic, childName, say, line, onDone }: ActivityProps) {
  const letters = useMemo(
    () =>
      Array.from(childName.toUpperCase())
        .filter((c) => /\p{L}/u.test(c))
        .slice(0, 8),
    [childName],
  );
  const tiles = useMemo(
    () =>
      shuffled(
        letters.map((l, i) => ({ id: i, l })),
        rng(topic.id + childName),
      ),
    [letters, topic.id, childName],
  );
  const [placed, setPlaced] = useState<number[]>([]);
  const [wobble, setWobble] = useState<number | null>(null);
  const { praise, retry } = useFeedback({ say, line, topic });
  const later = useLater();
  const prompt = line(topic.voice.intro);
  useSayOnShow(say, prompt);
  const empty = letters.length === 0;
  useEffect(() => {
    if (empty) onDone();
  }, [empty, onDone]);
  if (empty) return null;

  const expected = letters[placed.length];
  const choose = (id: number, l: string) => {
    if (l !== expected) {
      setWobble(id);
      retry();
      return;
    }
    const nextPlaced = [...placed, id];
    setPlaced(nextPlaced);
    setWobble(null);
    say(l);
    if (nextPlaced.length === letters.length) {
      later(() => {
        say(childName);
        praise();
      }, 600);
      later(() => onDone(), 2200);
    }
  };

  return (
    <Frame caption={prompt} onReplay={() => say(prompt)}>
      <View style={styles.row} accessibilityLabel="Your name so far">
        {letters.map((l, i) => (
          <View key={i} style={[styles.slot, placed[i] !== undefined && styles.filled]}>
            <Text variant="display">{placed[i] !== undefined ? l : ''}</Text>
          </View>
        ))}
      </View>
      <View style={styles.row}>
        {tiles
          .filter((t) => !placed.includes(t.id))
          .map((t) => (
            <Pressable
              key={t.id}
              accessibilityRole="button"
              accessibilityLabel={`Letter ${t.l}`}
              onPress={() => choose(t.id, t.l)}
              style={[styles.tile, wobble === t.id && styles.wobble]}
            >
              <Text variant="display">{t.l}</Text>
            </Pressable>
          ))}
      </View>
    </Frame>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center' },
  slot: {
    width: touch.child - 8,
    height: touch.child,
    borderRadius: radius.md,
    borderWidth: 4,
    borderStyle: 'dashed',
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filled: { borderStyle: 'solid', borderColor: colors.success, backgroundColor: '#E6F7EF' },
  tile: {
    width: touch.child + 8,
    height: touch.child + 8,
    borderRadius: radius.lg,
    backgroundColor: colors.yellow,
    borderWidth: 4,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wobble: { borderColor: colors.primary },
});
