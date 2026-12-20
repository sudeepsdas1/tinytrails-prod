import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { touch, spacing, colors, radius } from '@/theme/tokens';
import { playSound } from '@/features/audio/sounds';
import { GhostHand } from './Ghost';
import { Picture } from './Picture';
import type { Option, Round } from './derive';

export const IDLE_REPEAT_MS = 8000;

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
 * One round of tapping. Right taps are celebrated, wrong taps wobble and the line is said again.
 * After 8 seconds of nothing the line repeats and a ghost hand shows what to tap.
 */
export function RoundsView({
  rounds,
  say,
  onRoundDone,
  onAllDone,
  idleMs = IDLE_REPEAT_MS,
}: {
  rounds: Round[];
  say: (t: string) => void;
  onRoundDone?: () => void;
  onAllDone: () => void;
  idleMs?: number;
}) {
  const [index, setIndex] = useState(0);
  const [hits, setHits] = useState<string[]>([]);
  // Every tap bumps `touches`; the ghost hand shows only if nothing has happened since the last bump.
  const [touches, setTouches] = useState(0);
  const [hintFor, setHintFor] = useState(-1);
  const hint = hintFor === touches;
  const round = rounds[index];
  const prompt = round?.say ?? '';

  useEffect(() => {
    if (prompt) say(prompt);
    // spoken once per round
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  useEffect(() => {
    let again: ReturnType<typeof setInterval> | undefined;
    const first = setTimeout(() => {
      setHintFor(touches);
      say(prompt);
      again = setInterval(() => say(prompt), idleMs);
    }, idleMs);
    return () => {
      clearTimeout(first);
      clearInterval(again);
    };
  }, [touches, index, idleMs, prompt, say]);

  if (!round) return null;
  const need = round.need ?? 1;
  const size = round.options.length > 4 ? 96 : 150;
  const targetId =
    round.right === 'any'
      ? round.options.find((o) => !hits.includes(o.id))?.id
      : round.ordered
        ? round.right[hits.length]
        : round.right.find((r) => !hits.includes(r));

  const tap = (o: Option): boolean => {
    setTouches((n) => n + 1);
    if (hits.includes(o.id)) return true;
    const ok =
      round.right === 'any' ||
      (round.ordered ? round.right[hits.length] === o.id : round.right.includes(o.id));
    if (!ok) {
      say('Look again.');
      return false;
    }
    playSound('pop');
    const next = [...hits, o.id];
    setHits(next);
    if (next.length >= need) {
      onRoundDone?.();
      if (index + 1 >= rounds.length) onAllDone();
      else {
        setIndex(index + 1);
        setHits([]);
      }
    }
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
