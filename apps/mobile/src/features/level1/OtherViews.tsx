import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { playSound } from '@/features/audio/sounds';
import { colors, fonts, radius, spacing, touch } from '@/theme/tokens';
import { gameFeel } from './game/feel';
import { FitBox } from './game/FitBox';
import { RoundDots } from './game/GameStage';
import { PointerHand } from './game/PointerHand';
import { Squishy } from './game/Squishy';
import { useHandCue } from './game/useHandCue';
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

/** One thing to count: a springy tile that sparkles when it is counted. */
function CountTile({
  word,
  n,
  size,
  counted,
  hand,
  onHandDone,
  onTap,
}: {
  word: string;
  n: number;
  size: number;
  counted: boolean;
  hand: boolean;
  onHandDone: () => void;
  onTap: () => void;
}) {
  const [sparkle, setSparkle] = useState(0);
  const inner = Math.max(touch.child, size);
  return (
    <View>
      <Squishy
        accessibilityLabel={`${word} ${n}`}
        done={counted}
        sparkle={sparkle}
        onPress={() => {
          if (counted) return;
          setSparkle((k) => k + 1);
          onTap();
        }}
        ground
        faceStyle={[styles.countFace, { minWidth: inner, minHeight: inner }]}
      >
        <Picture option={{ id: `o${n}`, word, one: true }} size={size} />
      </Squishy>
      {hand ? <PointerHand onDone={onHandDone} /> : null}
    </View>
  );
}

/** The first ten things in one wide bar: one tap counts them all ("Ten!"). */
function TenBar({
  word,
  counted,
  hand,
  onHandDone,
  onTap,
}: {
  word: string;
  counted: boolean;
  hand: boolean;
  onHandDone: () => void;
  onTap: () => void;
}) {
  const [sparkle, setSparkle] = useState(0);
  return (
    <View style={styles.tenWrap}>
      <Squishy
        accessibilityLabel={`ten ${word}`}
        testID="ten-bar"
        done={counted}
        sparkle={sparkle}
        onPress={() => {
          if (counted) return;
          setSparkle((k) => k + 1);
          onTap();
        }}
        ground
        faceStyle={styles.tenFace}
      >
        <View style={styles.tenRow}>
          {Array.from({ length: 10 }, (_, i) => (
            <Picture key={i} option={{ id: `t${i}`, word, one: true }} size={26} />
          ))}
        </View>
        <Text style={styles.tenLabel}>10</Text>
      </Squishy>
      {hand ? <PointerHand onDone={onHandDone} /> : null}
    </View>
  );
}

/**
 * Tap each thing while the voice counts: "one", "two", "three"… Then the question "How many?"
 * with the right number and one other to tap. Dots on top show the two parts; a pointing hand
 * shows the next thing to tap at the start and after 5 seconds without a touch.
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
  useIdleReminder(reminder, say, counted ? -1 : tapped.length, counted ? 1e9 : idleMs);
  const cue = useHandCue(tapped.length, counted);
  const next = Array.from({ length: total }, (_, i) => i).find((i) => !tapped.includes(i));
  // Past ten the curriculum counts "ten and some more": the first ten are one bar, tapped once.
  const tens = total > 10 ? 10 : 0;
  const extra = total - tens;
  const size = extra > 8 ? 72 : extra > 4 ? 90 : 116;
  const parts = ask ? 2 : 1;
  const counting = (n: number) => {
    const line = `${NUMBER_WORDS[n] ?? String(n)}!`;
    say(line);
    if (n < total) return;
    gameFeel.cheer();
    playSound('chime');
    later(() => (ask ? setAsking(true) : onAllDone()), pauseAfter(line) + 300);
  };

  if (asking && ask) {
    return (
      <FitBox>
        <View style={styles.column}>
          <RoundDots total={parts} current={1} />
          <View style={[styles.field, styles.counted]}>
            {Array.from({ length: total }, (_, i) => (
              <Picture
                key={i}
                option={{ id: `s${i}`, word, one: true }}
                size={total > 6 ? 40 : 56}
              />
            ))}
          </View>
          <RoundsView
            rounds={[ask]}
            say={say}
            onPrompt={onPrompt}
            onAllDone={onAllDone}
            fit={false}
          />
        </View>
      </FitBox>
    );
  }
  return (
    <FitBox>
      <View style={styles.column}>
        <RoundDots total={parts} current={0} />
        <View style={styles.field}>
          {tens > 0 ? (
            <TenBar
              word={word}
              counted={tapped.includes(0)}
              hand={cue.show && next === 0}
              onHandDone={cue.done}
              onTap={() => {
                if (tapped.includes(0)) return;
                playSound('pop');
                setTapped(Array.from({ length: tens }, (_, i) => i));
                counting(tens);
              }}
            />
          ) : null}
          {Array.from({ length: extra }, (_, k) => k + tens).map((i) => (
            <CountTile
              key={i}
              word={word}
              n={i + 1}
              size={size}
              counted={tapped.includes(i)}
              hand={cue.show && i === next}
              onHandDone={cue.done}
              onTap={() => {
                if (counted || tapped.includes(i)) return;
                // Ten first, then the ones after it ("ten, eleven, twelve").
                if (tens > 0 && !tapped.includes(0)) return;
                playSound('pop');
                const n = tapped.length + 1;
                setTapped([...tapped, i]);
                counting(n);
              }}
            />
          ))}
        </View>
      </View>
    </FitBox>
  );
}

/**
 * The voice asks and the child answers out loud. The picture shows, a speech bubble with three
 * dots lights up while the app waits ("your turn"), then a cheer. Nothing is recorded: the
 * microphone is never used.
 */
/** A speech bubble whose three dots pulse in turn while it is the child's turn to talk. */
function YourTurn({ on }: { on: boolean }) {
  const [t] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!on) return;
    const loop = Animated.loop(
      Animated.timing(t, {
        toValue: 1,
        duration: 1200,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => {
      loop.stop();
      t.setValue(0);
    };
  }, [on, t]);
  return (
    <View
      style={[styles.turn, on && styles.turnOn]}
      accessible
      accessibilityLabel={on ? 'Your turn to say it' : undefined}
    >
      {[0, 1, 2].map((i) => (
        <Animated.View
          key={i}
          style={[
            styles.turnDot,
            {
              transform: [
                {
                  translateY: t.interpolate({
                    inputRange: [0, i * 0.2, i * 0.2 + 0.15, i * 0.2 + 0.3, 1],
                    outputRange: [0, 0, -8, 0, 0],
                  }),
                },
              ],
            },
          ]}
        />
      ))}
      <View style={[styles.turnTail, on && styles.turnTailOn]} />
    </View>
  );
}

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
      <YourTurn on={listening} />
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
  counted: {
    gap: spacing.xs,
    backgroundColor: '#FFF4E0',
    borderRadius: radius.lg,
    padding: spacing.sm,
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
  countFace: { padding: spacing.sm },
  tenWrap: { width: '100%', alignItems: 'center' },
  tenFace: {
    minHeight: touch.child,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    gap: 2,
  },
  tenRow: { flexDirection: 'row', gap: 2 },
  tenLabel: { fontFamily: fonts.extrabold, fontSize: 20, color: colors.ink },
  turn: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 22,
    paddingVertical: 18,
    borderRadius: radius.xl,
    borderWidth: 4,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    opacity: 0.4,
  },
  turnOn: { opacity: 1, borderColor: colors.primary, backgroundColor: colors.primaryLight },
  turnDot: { width: 16, height: 16, borderRadius: 8, backgroundColor: colors.primary },
  turnTail: {
    position: 'absolute',
    left: 18,
    bottom: -14,
    width: 22,
    height: 22,
    transform: [{ rotate: '45deg' }],
    backgroundColor: colors.surface,
    borderRightWidth: 4,
    borderBottomWidth: 4,
    borderColor: colors.border,
  },
  turnTailOn: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
});
