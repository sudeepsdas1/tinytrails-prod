import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { lineSeconds } from '@/features/audio/voice';
import { instrumentSound, playSound } from '@/features/audio/sounds';
import { animalCall } from './animalCalls';
import { radius, spacing, touch } from '@/theme/tokens';
import { gameFeel } from './game/feel';
import { FitBox } from './game/FitBox';
import { RoundDots } from './game/GameStage';
import { PointerHand } from './game/PointerHand';
import { Squishy } from './game/Squishy';
import { LOOK_AGAIN, PRAISE } from './howto';
import { Picture } from './Picture';
import type { Option, Round } from './derive';

export const IDLE_REPEAT_MS = 8000;
/** The pointing hand shows at the start of each round, then again after this long with no touch. */
export const HAND_IDLE_MS = 5000;
const HAND_FIRST_MS = 900;
/** After this many wrong taps in a round, the right answer glows. */
const GLOW_AFTER = 2;
/** How long the "look first" pictures of a memory round stay before one goes. */
export const PEEK_MS = 4000;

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

/** Whether a line already names this letter or number ("A!", "Big A, small a!"). */
const saysGlyph = (line: string, g: string): boolean =>
  new RegExp(`(^|[^A-Za-z0-9])${g.replace(/[^A-Za-z0-9]/g, '')}($|[^A-Za-z0-9])`, 'i').test(line);

/** The question and the "how to play" line, read as one. */
export const fullPrompt = (question: string, howTo: string): string =>
  howTo ? `${question} ${howTo}` : question;

function Tile({
  option,
  size,
  onTap,
  hand,
  onHandDone,
  hit,
  glow,
}: {
  option: Option;
  size: number;
  /** True for a right tap (or one that is ignored), false for a wrong one. */
  onTap: () => boolean;
  /** Show the pointing hand on this tile. */
  hand: boolean;
  onHandDone: () => void;
  hit: boolean;
  glow: boolean;
}) {
  const [wobble, setWobble] = useState(0);
  const [sparkle, setSparkle] = useState(0);
  const inner = Math.max(touch.child, size);
  return (
    <View>
      <Squishy
        accessibilityLabel={option.label ?? option.glyph ?? option.word ?? 'choice'}
        onPress={() => {
          if (onTap()) {
            if (!hit) setSparkle((n) => n + 1);
          } else setWobble((n) => n + 1);
        }}
        done={hit}
        glow={glow && !hit}
        wobble={wobble}
        sparkle={sparkle}
        // a letter or number is its own 3D block; pictures sit on a card with a soft shadow
        bare={!!option.glyph}
        ground={!option.glyph}
        faceStyle={[option.glyph ? null : styles.tile, { minWidth: inner, minHeight: inner }]}
      >
        <Picture option={option} size={size} />
      </Squishy>
      {hand ? <PointerHand onDone={onHandDone} /> : null}
    </View>
  );
}

/**
 * Rounds of tapping. The activity reads the first question; later rounds read their own. A right
 * tap sparkles and is celebrated out loud (the buddy cheers) before the next round; a wrong tap
 * wobbles, the buddy looks puzzled and a gentle hint is spoken; after two wrong taps the right
 * answer glows. A tapped letter or number says its own name first. A pointing hand shows what to
 * tap at the start (first round only, so later rounds get a real try) and after 5 seconds without
 * a touch (any touch hides it).
 * After 8 seconds of nothing the question is read again once (never in a loop). Dots on top show
 * the rounds.
 */
export function RoundsView({
  rounds,
  say,
  firstSaid,
  onAllDone,
  onPrompt,
  howTo = '',
  rightLine = (n) => PRAISE[n % PRAISE.length] ?? 'Yes!',
  wrongLine = () => LOOK_AGAIN,
  idleMs = IDLE_REPEAT_MS,
  fit = true,
}: {
  rounds: Round[];
  say: (t: string) => void;
  /** The first question, already read by the activity. */
  firstSaid?: string;
  onAllDone: () => void;
  /** Called with the question of each round, for the question bar. */
  onPrompt?: (question: string) => void;
  howTo?: string;
  rightLine?: (n: number) => string;
  wrongLine?: (round: number) => string;
  idleMs?: number;
  /** Shrink to fit the board on small phones (off when a parent view already does). */
  fit?: boolean;
}) {
  const [index, setIndex] = useState(0);
  // A memory round shows its "look first" pictures alone for a moment.
  const [peeking, setPeeking] = useState(() => Boolean(rounds[0]?.before?.length));
  const [hits, setHits] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  // Every touch bumps `touches`; the spoken reminder waits for a quiet spell after the last bump.
  const [touches, setTouches] = useState(0);
  const [roundStart, setRoundStart] = useState(0);
  const [wrongs, setWrongs] = useState(0);
  // The hand plays when `handFor` matches the current moment (round, touches, finished demos).
  const [cycle, setCycle] = useState(0);
  const [handFor, setHandFor] = useState('');
  const later = useTimers();
  const handKey = `${index}:${touches}:${cycle}`;
  const showHand = handFor === handKey && !busy;
  const round = rounds[index];
  const reminder = round ? fullPrompt(round.say, howTo) : '';

  useEffect(() => {
    if (!round) return;
    onPrompt?.(round.say);
    if (round.before?.length) {
      // `peeking` is already on: set with the first round, and again when a round starts below
      if (round.beforeSay) say(round.beforeSay);
      later(() => {
        setPeeking(false);
        say(round.say);
      }, PEEK_MS);
      return;
    }
    if (index > 0 || round.say !== firstSaid) say(round.say);
    // spoken once per round
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  useEffect(() => {
    if (busy || peeking) return;
    const id = setTimeout(() => say(reminder), idleMs);
    return () => clearTimeout(id);
  }, [touches, index, idleMs, reminder, say, busy, peeking]);

  useEffect(() => {
    if (busy || peeking) return;
    // Straight away only in the first round (to show how to play); later rounds get a try first.
    const first = index === 0 && touches === roundStart && cycle === 0;
    const id = setTimeout(() => setHandFor(handKey), first ? HAND_FIRST_MS : HAND_IDLE_MS);
    return () => clearTimeout(id);
  }, [handKey, busy, peeking, touches, roundStart, cycle, index]);
  // Two choices sit side by side (easier to compare than one above the other): each gets half the
  // board, less the tile's padding and the gap.
  const { width } = useWindowDimensions();
  const pairSize = Math.max(96, Math.min(150, Math.floor((width - 120) / 2) - 28));

  if (!round) return null;
  const need = round.need ?? 1;
  const size = round.options.length > 4 ? 96 : round.options.length > 2 ? 120 : round.options.length === 2 ? pairSize : 150;
  const targetId =
    round.right === 'any'
      ? round.options.find((o) => !hits.includes(o.id))?.id
      : round.ordered
        ? round.right[hits.length]
        : round.right.find((r) => !hits.includes(r));

  const tap = (o: Option): boolean => {
    if (busy || peeking) return true;
    setTouches((n) => n + 1);
    if (hits.includes(o.id)) return true;
    const ok =
      round.right === 'any' ||
      (round.ordered ? round.right[hits.length] === o.id : round.right.includes(o.id));
    const reply = ok ? (round.after ?? rightLine(index)) : wrongLine(index);
    // A letter or number says its own name ("B") first, unless the next line already says it.
    if (o.glyph && !saysGlyph(reply, o.glyph)) say(o.glyph.toUpperCase());
    // An animal says its call first ("Moo!"), unless the next line already has it.
    const call = o.glyph || o.silhouette ? undefined : animalCall(o.word);
    if (call && !reply.toLowerCase().includes(call.toLowerCase().replace(/[!,].*$/, ''))) say(call);
    if (!ok) {
      playSound('boop');
      gameFeel.hmm();
      setWrongs((n) => n + 1);
      say(reply);
      return false;
    }
    const sound = o.sound ? instrumentSound(o.sound) : null;
    playSound(sound ?? 'pop');
    const next = [...hits, o.id];
    setHits(next);
    if (next.length < need) return true;
    // Round done: say the cheer (or the card's line for this picture), then move on.
    const line = reply;
    playSound('chime');
    gameFeel.cheer();
    say(line);
    setBusy(true);
    later(() => {
      setBusy(false);
      if (index + 1 >= rounds.length) onAllDone();
      else {
        setIndex(index + 1);
        setPeeking(Boolean(rounds[index + 1]?.before?.length));
        setHits([]);
        setWrongs(0);
        setCycle(0);
        setRoundStart(touches + 1);
      }
    }, pauseAfter(line));
    return true;
  };

  const column = (
    <View style={styles.column} onTouchStart={() => setTouches((n) => n + 1)}>
      <RoundDots total={rounds.length} current={index} />
      {peeking && round.before ? (
        <View style={[styles.field, styles.show]} testID="look-first">
          {round.before.map((o) => (
            <Picture key={o.id} option={o} size={round.before!.length > 2 ? 84 : 130} />
          ))}
        </View>
      ) : round.show && round.show.length > 0 ? (
        <View style={[styles.field, styles.show]}>
          {round.show.map((o) => (
            <Picture key={o.id} option={o} size={round.show!.length > 2 ? 84 : 130} />
          ))}
        </View>
      ) : null}
      <View style={[styles.field, peeking && styles.hidden]} pointerEvents={peeking ? 'none' : 'auto'}>
        {round.options.map((o) => (
          <Tile
            key={o.id}
            option={o}
            size={size}
            hit={hits.includes(o.id)}
            hand={showHand && o.id === targetId}
            onHandDone={() => setCycle((n) => n + 1)}
            glow={wrongs >= GLOW_AFTER && round.right !== 'any' && o.id === targetId}
            onTap={() => tap(o)}
          />
        ))}
      </View>
    </View>
  );
  return fit ? <FitBox>{column}</FitBox> : column;
}

const styles = StyleSheet.create({
  column: { alignItems: 'center', gap: spacing.xl },
  show: { backgroundColor: '#FFF4E0', borderRadius: radius.lg, padding: spacing.md },
  field: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tile: { padding: spacing.sm },
  hidden: { opacity: 0 },
});
