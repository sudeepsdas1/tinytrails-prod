import { Illustration } from '@tinytrails/art';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { playSound } from '@/features/audio/sounds';
import { colors, radius, spacing, touch } from '@/theme/tokens';
import { GhostHand } from './Ghost';
import { NUMBER_WORDS, PRAISE } from './howto';
import { Picture } from './Picture';
import { IDLE_REPEAT_MS, fullPrompt, pauseAfter, useTimers } from './RoundsView';
import type { Option } from './derive';

/** Repeats `line` after `idleMs` of quiet, and every `idleMs` after that, until `bump` changes. */
function useIdleRepeat(line: string, say: (t: string) => void, bump: unknown, idleMs: number) {
  const [hintFor, setHintFor] = useState<unknown>(Symbol('none'));
  useEffect(() => {
    let again: ReturnType<typeof setInterval> | undefined;
    const first = setTimeout(() => {
      setHintFor(bump);
      say(line);
      again = setInterval(() => say(line), idleMs);
    }, idleMs);
    return () => {
      clearTimeout(first);
      clearInterval(again);
    };
  }, [line, say, bump, idleMs]);
  return hintFor === bump;
}

/** Tap each thing while the voice counts: "one", "two", "three"… then a cheer. */
export function CountView({
  word,
  total,
  question,
  howTo,
  say,
  onAllDone,
  idleMs = IDLE_REPEAT_MS,
}: {
  word: string;
  total: number;
  question: string;
  howTo: string;
  say: (t: string) => void;
  onAllDone: () => void;
  idleMs?: number;
}) {
  const [tapped, setTapped] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const later = useTimers();
  const hint = useIdleRepeat(fullPrompt(question, howTo), say, busy ? -1 : tapped.length, idleMs);
  useEffect(() => {
    say(fullPrompt(question, howTo));
    // once per activity
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const next = Array.from({ length: total }, (_, i) => i).find((i) => !tapped.includes(i));
  const size = total > 8 ? 80 : total > 4 ? 96 : 120;
  return (
    <View style={styles.field}>
      {Array.from({ length: total }, (_, i) => (
        <Pressable
          key={i}
          accessibilityRole="button"
          accessibilityLabel={`${word} ${i + 1}`}
          onPress={() => {
            if (busy || tapped.includes(i)) return;
            playSound('pop');
            const n = tapped.length + 1;
            const now = [...tapped, i];
            setTapped(now);
            if (now.length < total) {
              say(NUMBER_WORDS[n] ?? String(n));
              return;
            }
            const line = `${NUMBER_WORDS[n] ?? String(n)}! ${PRAISE[0]}`;
            say(line);
            setBusy(true);
            later(onAllDone, pauseAfter(line));
          }}
          style={[
            styles.tile,
            { minWidth: Math.max(touch.child, size), minHeight: Math.max(touch.child, size) },
            tapped.includes(i) && styles.hit,
          ]}
        >
          <Picture option={{ id: `o${i}`, word }} size={size} />
          {hint && !busy && i === next ? <GhostHand /> : null}
        </Pressable>
      ))}
    </View>
  );
}

/**
 * The voice asks and the child answers out loud. The picture shows, the ear glows while the app
 * waits, then a cheer. Nothing is recorded: the microphone is never used.
 */
export function SpeakView({
  option,
  question,
  howTo,
  pauseMs,
  say,
  onAllDone,
}: {
  option: Option;
  question: string;
  howTo: string;
  pauseMs: number;
  say: (t: string) => void;
  onAllDone: () => void;
}) {
  const [listening, setListening] = useState(false);
  const later = useTimers();
  useEffect(() => {
    const prompt = fullPrompt(question, howTo);
    say(prompt);
    const wait = pauseAfter(prompt);
    later(() => setListening(true), wait);
    later(() => {
      setListening(false);
      say(PRAISE[2] ?? 'Well done!');
      playSound('chime');
    }, wait + pauseMs);
    later(onAllDone, wait + pauseMs + 1500);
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

/** Stories, songs and games without their own screen yet: watch and listen, then tap the tick. */
export function WatchView({
  options,
  question,
  howTo,
  say,
  onAllDone,
  idleMs = IDLE_REPEAT_MS,
}: {
  options: Option[];
  question: string;
  howTo: string;
  say: (t: string) => void;
  onAllDone: () => void;
  idleMs?: number;
}) {
  const prompt = fullPrompt(question, howTo);
  const hint = useIdleRepeat(prompt, say, 0, idleMs);
  useEffect(() => {
    say(prompt);
    // once per activity
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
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
        style={[styles.tile, styles.tick, { minWidth: touch.child, minHeight: touch.child }]}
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
  tick: { borderColor: colors.success },
  hit: { borderColor: colors.success, opacity: 0.6 },
});
