import { useCallback, useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { lineSeconds } from '@/features/audio/voice';
import { playSound } from '@/features/audio/sounds';
import { colors, radius, spacing, touch } from '@/theme/tokens';
import { GhostHand } from './Ghost';
import { LOOK_AGAIN, PRAISE } from './howto';
import { Picture } from './Picture';
import type { Option, Round } from './derive';

export const IDLE_REPEAT_MS = 8000;

/** How long to wait for a spoken line to end before moving on. */
export const pauseAfter = (line: string): number =>
  Math.min(4000, Math.max(1200, Math.round((lineSeconds(line) ?? 1) * 1000) + 400));

/** Timers that are all cleared when the screen closes. */
export function useTimers() {
  const [ids] = useState(() => new Set<ReturnType<typeof setTimeout>>());
  useEffect(() => () => ids.forEach(clearTimeout), [ids]);
  return useCallback(
    (fn: () => void, ms: number) => {
      const id = setTimeout(() => {
        ids.delete(id);
        fn();
      }, ms);
      ids.add(id);
    },
    [ids],
  );
}

/** The question and the "how to play" line, read as one. */
export const fullPrompt = (question: string, howTo: string): string =>
  howTo ? `${question} ${howTo}` : question;

function Tile({
  option,
  size,
  onTap,
  ghost,
  hit,
}: {
  option: Option;
  size: number;
  onTap: () => boolean;
  ghost: boolean;
  hit: boolean;
}) {
  const [shake] = useState(() => new Animated.Value(0));
  const wobble = () =>
    Animated.sequence([
      Animated.timing(shake, { toValue: 1, duration: 60, useNativeDriver: true }),
      Animated.timing(shake, { toValue: -1, duration: 90, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  return (
    <Animated.View
      style={{
        transform: [
          { translateX: shake.interpolate({ inputRange: [-1, 1], outputRange: [-10, 10] }) },
        ],
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={option.word ?? option.glyph ?? 'choice'}
        onPress={() => {
          if (!onTap()) wobble();
        }}
        style={[
          styles.tile,
          { minWidth: Math.max(touch.child, size), minHeight: Math.max(touch.child, size) },
          hit && styles.hit,
        ]}
      >
        <Picture option={option} size={size} />
        {ghost ? <GhostHand /> : null}
      </Pressable>
    </Animated.View>
  );
}

/**
 * Rounds of tapping. Each round reads its question and the "how to play" line. A right tap is
 * celebrated out loud before the next round; a wrong tap wobbles and gets a gentle hint. After 8
 * seconds of nothing the question is read again and a ghost hand shows what to tap.
 */
export function RoundsView({
  rounds,
  say,
  onAllDone,
  onPrompt,
  howTo = '',
  rightLine = (n) => PRAISE[n % PRAISE.length] ?? 'Yes!',
  wrongLine = () => LOOK_AGAIN,
  idleMs = IDLE_REPEAT_MS,
}: {
  rounds: Round[];
  say: (t: string) => void;
  onAllDone: () => void;
  /** Called with the question of each round, for the question bar. */
  onPrompt?: (question: string) => void;
  howTo?: string;
  rightLine?: (n: number) => string;
  wrongLine?: (round: number) => string;
  idleMs?: number;
}) {
  const [index, setIndex] = useState(0);
  const [hits, setHits] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  // Every tap bumps `touches`; the ghost hand shows only if nothing has happened since the last bump.
  const [touches, setTouches] = useState(0);
  const [hintFor, setHintFor] = useState(-1);
  const later = useTimers();
  const hint = hintFor === touches && !busy;
  const round = rounds[index];
  const prompt = round ? fullPrompt(round.say, index === 0 ? howTo : '') : '';
  const reminder = round ? fullPrompt(round.say, howTo) : '';

  useEffect(() => {
    if (!round) return;
    onPrompt?.(round.say);
    say(prompt);
    // spoken once per round
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  useEffect(() => {
    if (busy) return;
    let again: ReturnType<typeof setInterval> | undefined;
    const first = setTimeout(() => {
      setHintFor(touches);
      say(reminder);
      again = setInterval(() => say(reminder), idleMs);
    }, idleMs);
    return () => {
      clearTimeout(first);
      clearInterval(again);
    };
  }, [touches, index, idleMs, reminder, say, busy]);

  if (!round) return null;
  const need = round.need ?? 1;
  const size = round.options.length > 4 ? 96 : round.options.length > 2 ? 120 : 150;
  const targetId =
    round.right === 'any'
      ? round.options.find((o) => !hits.includes(o.id))?.id
      : round.ordered
        ? round.right[hits.length]
        : round.right.find((r) => !hits.includes(r));

  const tap = (o: Option): boolean => {
    if (busy) return true;
    setTouches((n) => n + 1);
    if (hits.includes(o.id)) return true;
    const ok =
      round.right === 'any' ||
      (round.ordered ? round.right[hits.length] === o.id : round.right.includes(o.id));
    if (!ok) {
      say(wrongLine(index));
      return false;
    }
    playSound('pop');
    const next = [...hits, o.id];
    setHits(next);
    if (next.length < need) return true;
    // Round done: say the cheer (or the card's line for this picture), then move on.
    const line = round.after ?? rightLine(index);
    say(line);
    setBusy(true);
    later(() => {
      setBusy(false);
      if (index + 1 >= rounds.length) onAllDone();
      else {
        setIndex(index + 1);
        setHits([]);
      }
    }, pauseAfter(line));
    return true;
  };

  return (
    <View style={styles.field}>
      {round.options.map((o) => (
        <Tile
          key={o.id}
          option={o}
          size={size}
          hit={hits.includes(o.id)}
          ghost={hint && o.id === targetId}
          onTap={() => tap(o)}
        />
      ))}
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
