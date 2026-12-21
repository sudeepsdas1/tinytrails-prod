import { Illustration } from '@tinytrails/art';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { playSound } from '@/features/audio/sounds';
import { colors, radius, spacing, touch } from '@/theme/tokens';
import { GhostHand } from './Ghost';
import { NUMBER_WORDS, PRAISE } from './howto';
import { Picture } from './Picture';
import { IDLE_REPEAT_MS, RoundsView, pauseAfter, useTimers } from './RoundsView';
import type { Option, Round } from './derive';

/**
 * Says `line` once after `idleMs` with no change to `bump`, and reports that the child is stuck
 * (to show the ghost hand). Never loops: the next reminder needs a new tap first.
 */
function useIdleReminder(line: string, say: (t: string) => void, bump: unknown, idleMs: number) {
  const [hintFor, setHintFor] = useState<unknown>(Symbol('none'));
  useEffect(() => {
    const id = setTimeout(() => {
      setHintFor(bump);
      say(line);
    }, idleMs);
    return () => clearTimeout(id);
  }, [line, say, bump, idleMs]);
  return hintFor === bump;
}

/**
 * Tap each thing while the voice counts: "one", "two", "three"… Then the question "How many?"
 * with the right number and one other to tap.
 */
export function CountView({
  word,
  total,
  ask,
  reminder,
  say,
  onPrompt,
  onAllDone,
  idleMs = IDLE_REPEAT_MS,
}: {
  word: string;
  total: number;
  ask: Round | null;
  /** The question and "how to play" line, read again if the child is stuck. */
  reminder: string;
  say: (t: string) => void;
  onPrompt?: (q: string) => void;
  onAllDone: () => void;
  idleMs?: number;
}) {
  const [tapped, setTapped] = useState<number[]>([]);
  const [asking, setAsking] = useState(false);
  const counted = tapped.length >= total;
  const later = useTimers();
  const hint = useIdleReminder(reminder, say, counted ? -1 : tapped.length, counted ? 1e9 : idleMs);
  const next = Array.from({ length: total }, (_, i) => i).find((i) => !tapped.includes(i));
  const size = total > 8 ? 72 : total > 4 ? 90 : 116;

  if (asking && ask) {
    return (
      <View style={styles.column}>
        <View style={[styles.field, styles.counted]}>
          {Array.from({ length: total }, (_, i) => (
            <Picture key={i} option={{ id: `s${i}`, word }} size={total > 6 ? 40 : 56} />
          ))}
        </View>
        <RoundsView rounds={[ask]} say={say} onPrompt={onPrompt} onAllDone={onAllDone} />
      </View>
    );
  }
  return (
    <View style={styles.field}>
      {Array.from({ length: total }, (_, i) => (
        <Pressable
          key={i}
          accessibilityRole="button"
          accessibilityLabel={`${word} ${i + 1}`}
          onPress={() => {
            if (counted || tapped.includes(i)) return;
            playSound('pop');
            const n = tapped.length + 1;
            setTapped([...tapped, i]);
            const line = `${NUMBER_WORDS[n] ?? String(n)}!`;
            say(line);
            if (n < total) return;
            later(() => (ask ? setAsking(true) : onAllDone()), pauseAfter(line) + 300);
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

/**
 * The voice asks and the child answers out loud. The picture shows, the ear glows while the app
 * waits, then a cheer. Nothing is recorded: the microphone is never used.
 */
export function SpeakView({
  option,
  waitMs,
  pauseMs,
  say,
  onAllDone,
}: {
  option: Option;
  /** How long the activity's opening line takes. */
  waitMs: number;
  pauseMs: number;
  say: (t: string) => void;
  onAllDone: () => void;
}) {
  const [listening, setListening] = useState(false);
  const later = useTimers();
  useEffect(() => {
    later(() => setListening(true), waitMs);
    later(() => {
      setListening(false);
      say(PRAISE[2] ?? 'Well done!');
      playSound('chime');
    }, waitMs + pauseMs);
    later(onAllDone, waitMs + pauseMs + 1500);
    // runs once per activity
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <View style={styles.column}>
      <View style={styles.tile}>
        <Picture option={option} size={180} />
      </View>
      <View style={[styles.ear, listening && styles.earOn]}>
        <Illustration slug="speaker" size={56} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  column: { alignItems: 'center', gap: spacing.xl },
  field: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  counted: { gap: spacing.xs, backgroundColor: '#FFF4E0', borderRadius: radius.lg, padding: spacing.sm },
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
  ear: { padding: spacing.sm, borderRadius: radius.pill, opacity: 0.35 },
  earOn: { opacity: 1, backgroundColor: colors.primaryLight },
});
