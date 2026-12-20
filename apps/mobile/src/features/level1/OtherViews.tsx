import { Illustration } from '@tinytrails/art';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { playSound } from '@/features/audio/sounds';
import { colors, radius, spacing, touch } from '@/theme/tokens';
import { GhostHand } from './Ghost';
import { Picture } from './Picture';
import { IDLE_REPEAT_MS } from './RoundsView';
import type { Option } from './derive';

const NUMBER_WORDS = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
  'twenty',
];

/** Tap each thing while the voice counts. */
export function CountView({
  word,
  total,
  say,
  onAllDone,
  idleMs = IDLE_REPEAT_MS,
}: {
  word: string;
  total: number;
  say: (t: string) => void;
  onAllDone: () => void;
  idleMs?: number;
}) {
  const [tapped, setTapped] = useState<number[]>([]);
  const [hintAt, setHintAt] = useState(-1);
  const hint = hintAt === tapped.length;
  useEffect(() => {
    const id = setTimeout(() => setHintAt(tapped.length), idleMs);
    return () => clearTimeout(id);
  }, [tapped.length, idleMs]);
  const next = Array.from({ length: total }, (_, i) => i).find((i) => !tapped.includes(i));
  const size = total > 8 ? 80 : 110;
  return (
    <View style={styles.field}>
      {Array.from({ length: total }, (_, i) => (
        <Pressable
          key={i}
          accessibilityRole="button"
          accessibilityLabel={`${word} ${i + 1}`}
          onPress={() => {
            if (tapped.includes(i)) return;
            playSound('pop');
            const n = tapped.length + 1;
            say(NUMBER_WORDS[n] ?? String(n));
            const now = [...tapped, i];
            setTapped(now);
            if (now.length >= total) onAllDone();
          }}
          style={[
            styles.tile,
            { minWidth: Math.max(touch.child, size), minHeight: Math.max(touch.child, size) },
            tapped.includes(i) && styles.hit,
          ]}
        >
          <Picture option={{ id: `o${i}`, word }} size={size} />
          {hint && i === next ? <GhostHand /> : null}
        </Pressable>
      ))}
    </View>
  );
}

/** The voice asks and the child answers out loud: show the thing, wait a few seconds, then celebrate. */
export function SpeakView({
  option,
  pauseMs,
  say,
  onAllDone,
}: {
  option: Option;
  pauseMs: number;
  say: (t: string) => void;
  onAllDone: () => void;
}) {
  const [listening, setListening] = useState(false);
  useEffect(() => {
    const a = setTimeout(() => setListening(true), 1500);
    const b = setTimeout(() => {
      say('Well done!');
      playSound('chime');
    }, 1500 + pauseMs);
    const c = setTimeout(onAllDone, 1500 + pauseMs + 1500);
    return () => [a, b, c].forEach(clearTimeout);
    // runs once per activity
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <View style={styles.field}>
      <View style={styles.tile}>
        <Picture option={option} size={180} />
      </View>
      {listening ? <Illustration slug="speaker" size={64} /> : null}
    </View>
  );
}

/** Used for stories, songs and games that have no content of their own yet: watch, then tap the tick. */
export function WatchView({
  options,
  say,
  line,
  onAllDone,
  idleMs = IDLE_REPEAT_MS,
}: {
  options: Option[];
  say: (t: string) => void;
  line: string;
  onAllDone: () => void;
  idleMs?: number;
}) {
  const [hint, setHint] = useState(false);
  useEffect(() => {
    const first = setTimeout(() => setHint(true), idleMs);
    const again = setInterval(() => say(line), idleMs);
    return () => {
      clearTimeout(first);
      clearInterval(again);
    };
  }, [idleMs, line, say]);
  return (
    <View style={styles.field}>
      {options.map((o) => (
        <View key={o.id} style={styles.tile}>
          <Picture option={o} size={160} />
        </View>
      ))}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Done"
        onPress={onAllDone}
        style={[styles.tile, { minWidth: touch.child, minHeight: touch.child }]}
      >
        <Illustration slug="check" size={72} />
        {hint ? <GhostHand /> : null}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 4,
    borderColor: colors.border,
    padding: spacing.sm,
  },
  hit: { borderColor: colors.success, opacity: 0.6 },
});
