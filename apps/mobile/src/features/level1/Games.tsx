import { Illustration, hasIllustration } from '@tinytrails/art';
import { useEffect, useMemo, useState } from 'react';
import {
  Animated,
  Easing,
  PanResponder,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import Svg, { Circle, G, Path, Text as SvgText } from 'react-native-svg';
import { Text } from '@/components/ui';
import { playSound, type SoundName } from '@/features/audio/sounds';
import { colors, radius, spacing, touch } from '@/theme/tokens';
import { animalCall } from './animalCalls';
import { artSlugFor, type Option, type PositionWord } from './derive';
import { gameFeel } from './game/feel';
import { RoundDots } from './game/GameStage';
import { PointerHand } from './game/PointerHand';
import { Squishy } from './game/Squishy';
import { useHandCue } from './game/useHandCue';
import { LOOK_AGAIN, NUMBER_WORDS, PRAISE } from './howto';
import { firstMove, letterLength, strokePath, strokesFor } from './letters';
import { Picture } from './Picture';
import { pauseAfter, useTimers } from './RoundsView';

type Say = (t: string) => void;

/** After this many wrong taps, the right answer glows. */
const GLOW_AFTER = 2;

/** A right answer: sound, the buddy cheers. */
function cheer(sound: SoundName = 'pop') {
  playSound(sound);
  gameFeel.cheer();
}

/** A wrong answer: a soft boop and a puzzled buddy (the hint is spoken by the game). */
function miss() {
  playSound('boop');
  gameFeel.hmm();
}

type Outcome = 'right' | 'wrong' | void;

/**
 * A springy 3D tile for the games. `onPress` says how the tap went: 'right' sparkles, 'wrong'
 * wobbles. `selected` lifts it with an orange edge; `hand` shows the pointing hand on it.
 */
function Tile({
  children,
  onPress,
  selected,
  done,
  label,
  size,
  hand,
  onHandDone,
  glow,
}: {
  children: React.ReactNode;
  onPress: () => Outcome;
  selected?: boolean;
  done?: boolean;
  label: string;
  size?: number;
  hand?: boolean;
  onHandDone?: () => void;
  glow?: boolean;
}) {
  const [wobble, setWobble] = useState(0);
  const [sparkle, setSparkle] = useState(0);
  return (
    <View>
      <Squishy
        accessibilityLabel={label}
        onPress={() => {
          const r = onPress();
          if (r === 'right') setSparkle((n) => n + 1);
          else if (r === 'wrong') setWobble((n) => n + 1);
        }}
        done={done}
        glow={glow && !done}
        wobble={wobble}
        sparkle={sparkle}
        lip={selected ? '#E0892A' : undefined}
        ground
        faceStyle={[styles.tile, size ? { minWidth: size, minHeight: size } : null, selected && styles.selected]}
      >
        {children}
      </Squishy>
      {hand ? <PointerHand onDone={onHandDone} /> : null}
    </View>
  );
}

const nameOf = (o: Option) => o.label ?? o.glyph ?? o.word ?? '';

// --------------------------------------------------------------------------------------------
/** Tap a picture to pick it up, then tap the basket it belongs in. */
export function SortView({
  items,
  bins,
  say,
  onDone,
}: {
  items: { option: Option; bin: string; after?: string }[];
  bins: Option[];
  say: Say;
  onDone: () => void;
}) {
  const [placed, setPlaced] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [touches, setTouches] = useState(0);
  const [wrongs, setWrongs] = useState(0);
  const later = useTimers();
  const next = items.findIndex((_, i) => !placed.includes(i));
  const finished = placed.length >= items.length;
  const cue = useHandCue(touches, finished);
  // Three (or five or more) pictures sit three to a row, so they are drawn a little smaller; four
  // stay big, two to a row. Three baskets get smaller too. Tiles stay at least 88 dp.
  const itemSize = items.length === 3 || items.length >= 5 ? 66 : 78;
  const binSize = bins.length >= 3 ? 72 : 84;

  const tapItem = (i: number): Outcome => {
    setTouches((n) => n + 1);
    if (finished || placed.includes(i)) return;
    setPicked(i);
    playSound('plink');
    say(`${nameOf(items[i]!.option)}.`);
    // an animal also says its call ("Moo!")
    const call = animalCall(items[i]!.option.word);
    if (call) say(call);
  };
  const tapBin = (bin: Option): Outcome => {
    setTouches((n) => n + 1);
    if (finished) return;
    if (picked === null) {
      say('Tap a picture first.');
      return 'wrong';
    }
    if (items[picked]!.bin !== bin.id) {
      miss();
      setWrongs((n) => n + 1);
      say(LOOK_AGAIN);
      return 'wrong';
    }
    cheer();
    const now = [...placed, picked];
    const pair = items[picked]!.after;
    setPlaced(now);
    setPicked(null);
    setWrongs(0);
    if (now.length >= items.length) {
      const last = pair ? `${pair} ${PRAISE[2]!}` : PRAISE[2]!;
      say(last);
      later(onDone, pauseAfter(last));
    } else say(pair ?? (bin.label ? `${bin.label}!` : PRAISE[0]!));
    return 'right';
  };

  return (
    <View style={styles.column}>
      <View style={styles.row}>
        {items.map((it, i) =>
          placed.includes(i) ? null : (
            <Tile
              key={it.option.id}
              label={nameOf(it.option)}
              selected={picked === i}
              onPress={() => tapItem(i)}
              hand={cue.show && picked === null && i === next}
              onHandDone={cue.done}
            >
              <Picture option={{ ...it.option, label: undefined }} size={itemSize} />
            </Tile>
          ),
        )}
      </View>
      {/* baskets keep one line free for what goes in, and line up at the top as they fill */}
      <View style={[styles.row, styles.binRow]}>
        {bins.map((b) => (
          <Tile
            key={b.id}
            label={b.label ?? b.word ?? 'basket'}
            onPress={() => tapBin(b)}
            hand={cue.show && picked !== null && items[picked]?.bin === b.id}
            onHandDone={cue.done}
            glow={wrongs >= GLOW_AFTER && picked !== null && items[picked]?.bin === b.id}
          >
            <View style={[styles.bin, bins.length >= 3 && styles.binSmall]}>
              <Picture option={b} size={binSize} />
              <View style={styles.binItems}>
                {items.map((it, i) =>
                  placed.includes(i) && it.bin === b.id ? (
                    <Picture key={it.option.id} option={{ ...it.option, label: undefined }} size={34} />
                  ) : null,
                )}
              </View>
            </View>
          </Tile>
        ))}
      </View>
    </View>
  );
}

// --------------------------------------------------------------------------------------------
/** Tap a paint pot, then the picture. The real colour wins; others paint it but get a hint. */
export function PaintView({
  picture,
  pots,
  answer,
  yes,
  no,
  say,
  onDone,
}: {
  picture: string;
  pots: Option[];
  answer: string | null;
  yes: string;
  no: string;
  say: Say;
  onDone: () => void;
}) {
  const [pot, setPot] = useState<Option | null>(null);
  const [painted, setPainted] = useState<string | null>(null);
  const [won, setWon] = useState(false);
  const [touches, setTouches] = useState(0);
  const [wrongs, setWrongs] = useState(0);
  const later = useTimers();
  const cue = useHandCue(touches, won);
  const rightPot = pots.find((p) => p.word === answer) ?? pots[0];
  // A colouring page keeps dark parts, so a black thing (a crow) would arrive already black: it
  // keeps the pale picture to paint instead.
  const page = answer?.toLowerCase() === 'black' ? undefined : artSlugFor(picture, hasIllustration);

  const tapPicture = (): Outcome => {
    setTouches((n) => n + 1);
    if (won) return;
    if (!pot) {
      say('Tap a paint pot first.');
      return 'wrong';
    }
    setPainted(pot.color ?? null);
    if (!answer || pot.word === answer) {
      cheer();
      setWon(true);
      say(yes);
      later(onDone, pauseAfter(yes) + 600);
      return 'right';
    }
    miss();
    setWrongs((n) => n + 1);
    say(no);
    return 'wrong';
  };

  return (
    <View style={styles.column}>
      <View style={styles.row}>
        {pots.map((p) => (
          <Tile
            key={p.id}
            label={`${p.word} paint`}
            selected={pot?.id === p.id}
            onPress={() => {
              setTouches((n) => n + 1);
              setPot(p);
              playSound('plink');
              say(`${p.word}!`);
            }}
            hand={cue.show && !pot && p.id === rightPot?.id}
            onHandDone={cue.done}
            glow={wrongs >= GLOW_AFTER && pot?.id !== rightPot?.id && p.id === rightPot?.id}
          >
            <Picture option={p} size={70} />
          </Tile>
        ))}
      </View>
      <Tile label={picture} onPress={tapPicture} hand={cue.show && !!pot && !won} onHandDone={cue.done}>
        {/* A colouring page: white with its outline, then the paint the child chose. The right
            colour turns into the real picture; when any colour will do, the child's colour stays. */}
        {won && answer ? (
          <Picture option={{ id: 'done', word: picture }} size={200} />
        ) : page ? (
          <Illustration slug={page} size={200} colouring={painted ?? '#FFFFFF'} />
        ) : (
          <Picture option={{ id: 'p', word: picture, tint: painted ?? '#D9DCE1' }} size={200} />
        )}
      </Tile>
    </View>
  );
}

// --------------------------------------------------------------------------------------------
/** Feed the animal exactly `target` pieces of food, counting each one. */
export function FeedView({
  animal,
  food,
  total,
  target,
  full,
  say,
  onDone,
}: {
  animal: string;
  food: string;
  total: number;
  target: number;
  /** Said when the animal has had enough ("I'm full! Only 3."). */
  full: string;
  say: Say;
  onDone: () => void;
}) {
  const [eaten, setEaten] = useState<number[]>([]);
  const later = useTimers();
  const done = eaten.length >= target;
  const cue = useHandCue(eaten.length, done);
  const nextFood = Array.from({ length: total }, (_, k) => k).find((k) => !eaten.includes(k));
  return (
    <View style={styles.column}>
      <View style={styles.center}>
        <Illustration slug={animal} size={170} label={animal} />
        <Text variant="title">{`${eaten.length} / ${target}`}</Text>
      </View>
      <View style={styles.row}>
        {Array.from({ length: total }, (_, i) =>
          eaten.includes(i) ? null : (
            <Tile
              key={i}
              label={`${food} ${i + 1}`}
              onPress={() => {
                if (done) return;
                playSound('pop');
                const now = [...eaten, i];
                setEaten(now);
                const n = now.length;
                say(`${NUMBER_WORDS[n] ?? n}!`);
                if (n >= target) {
                  gameFeel.cheer();
                  say(full);
                  later(onDone, pauseAfter(`${n}`) + pauseAfter(full));
                }
                return 'right';
              }}
              hand={cue.show && !done && i === nextFood}
              onHandDone={cue.done}
            >
              <Picture option={{ id: `f${i}`, word: food, one: true }} size={64} />
            </Tile>
          ),
        )}
      </View>
    </View>
  );
}

// --------------------------------------------------------------------------------------------
const FIELD_W = 300;
const FIELD_H = 270;
const SPOT: Record<PositionWord, { x: number; y: number; behind?: boolean }> = {
  in: { x: 150, y: 128 }, // over the open top of the box (the only place used with in)
  out: { x: 40, y: 230 },
  on: { x: 150, y: 70 },
  under: { x: 150, y: 245 },
  up: { x: 150, y: 50 },
  down: { x: 150, y: 245 },
  'next to': { x: 268, y: 180 },
  behind: { x: 150, y: 92, behind: true },
  left: { x: 32, y: 170 },
  right: { x: 268, y: 170 },
};

/** Tap the glowing spot where the voice says the thing should go: in, out, on, under... */
export function PositionView({
  mover,
  place,
  rounds,
  say,
  onPrompt,
  onDone,
}: {
  mover: string;
  place: string;
  rounds: { word: PositionWord; say: string; after: string }[];
  say: Say;
  onPrompt?: (q: string) => void;
  onDone: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [at, setAt] = useState<PositionWord | null>(null);
  const [busy, setBusy] = useState(false);
  const [touches, setTouches] = useState(0);
  const [wrongs, setWrongs] = useState(0);
  const later = useTimers();
  const cue = useHandCue(`${index}-${touches}`, busy);
  const round = rounds[index];
  const words = useMemo(() => [...new Set(rounds.map((r) => r.word))], [rounds]);
  useEffect(() => {
    if (!round) return;
    onPrompt?.(round.say);
    if (index > 0) say(round.say);
    // the first question is read by the activity
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);
  if (!round) return null;
  const tap = (w: PositionWord): Outcome => {
    setTouches((n) => n + 1);
    if (busy) return;
    if (w !== round.word) {
      miss();
      setWrongs((n) => n + 1);
      say(LOOK_AGAIN);
      return 'wrong';
    }
    cheer('chime');
    setAt(w);
    setBusy(true);
    say(round.after);
    later(() => {
      setBusy(false);
      setWrongs(0);
      if (index + 1 >= rounds.length) onDone();
      else setIndex(index + 1);
    }, pauseAfter(round.after));
    return 'right';
  };
  const moverAt = at ? SPOT[at] : { x: 40, y: 40 };
  return (
    <View style={styles.column}>
    <RoundDots total={rounds.length} current={index} />
    <View style={[styles.field, { width: FIELD_W, height: FIELD_H }]}>
      {at && SPOT[at].behind ? (
        <View style={[styles.abs, { left: moverAt.x - 32, top: moverAt.y - 32 }]}>
          <Picture option={{ id: 'm', word: mover }} size={64} />
        </View>
      ) : null}
      <View style={[styles.abs, { left: 150 - 75, top: 150 - 75 }]}>
        <Picture option={{ id: 'p', word: place }} size={150} />
      </View>
      {words.map((w) => (
        <View key={w} style={[styles.abs, { left: SPOT[w].x - touch.child / 2, top: SPOT[w].y - touch.child / 2 }]}>
          <Squishy
            accessibilityLabel={w}
            onPress={() => {
              tap(w);
            }}
            rounded={touch.child / 2}
            bare
            glow={wrongs >= GLOW_AFTER && !busy && w === round.word}
            faceStyle={styles.spot}
          >
            <View />
          </Squishy>
          {cue.show && w === round.word ? <PointerHand onDone={cue.done} /> : null}
        </View>
      ))}
      {!at || !SPOT[at].behind ? (
        <View pointerEvents="none" style={[styles.abs, { left: moverAt.x - 32, top: moverAt.y - 32 }]}>
          <Picture option={{ id: 'm', word: mover }} size={64} />
        </View>
      ) : null}
    </View>
    </View>
  );
}

// --------------------------------------------------------------------------------------------
/** The smallest cup (three cups on a narrow phone); the glow ring is sized from it. */
const CUP = 96;
const CUP_GAP = 16;

/** The ball hides under a cup, the cups swap slowly, the child taps the cup with the ball. */
export function CupsView({ cupsPerRound, say, onDone }: { cupsPerRound: number[]; say: Say; onDone: () => void }) {
  const [round, setRound] = useState(0);
  return (
    <View style={styles.column}>
      <RoundDots total={cupsPerRound.length} current={round} />
      <CupsRound
        key={round}
        count={cupsPerRound[round] ?? 2}
        round={round}
        say={say}
        onWin={() => (round + 1 >= cupsPerRound.length ? onDone() : setRound(round + 1))}
      />
    </View>
  );
}

/**
 * One round of the cups game: the cups lift to show the ball, come down over it, swap slowly
 * (one passing over the other, so a child can follow it), then the child taps a cup and it lifts.
 */
function CupsRound({ count, round, say, onWin }: { count: number; round: number; say: Say; onWin: () => void }) {
  const n = count;
  const { width } = useWindowDimensions();
  // As big as the row allows: two cups get much bigger than three.
  const size = Math.max(CUP, Math.min(140, Math.floor((width - 72) / n) - CUP_GAP));
  const step = size + CUP_GAP;
  const ball = Math.round(size * 0.5);
  const rise = size * 0.62;
  // slots[cup] = where that cup is now; the ball is under cup 0.
  const [slots, setSlots] = useState<number[]>(() => Array.from({ length: n }, (_, i) => i));
  const [phase, setPhase] = useState<'show' | 'cover' | 'mix' | 'pick' | 'lift'>('show');
  const [lifted, setLifted] = useState<number | null>(null);
  const [wrongs, setWrongs] = useState(0);
  const [x] = useState(() => Array.from({ length: n }, (_, i) => new Animated.Value(i * step)));
  // 1 = up (ball showing), 0 = down on the table.
  const [lift] = useState(() => Array.from({ length: n }, () => new Animated.Value(1)));
  // A little hop while swapping: one cup goes over, the other under.
  const [hop] = useState(() => Array.from({ length: n }, () => new Animated.Value(0)));
  const later = useTimers();

  const move = (v: Animated.Value, toValue: number, duration: number) =>
    Animated.timing(v, { toValue, duration, easing: Easing.inOut(Easing.quad), useNativeDriver: true });

  useEffect(() => {
    if (round > 0) say('Watch the ball!');
    // Show the ball, bring the cups down over it, then swap a few times.
    let current = Array.from({ length: count }, (_, i) => i);
    later(() => {
      setPhase('cover');
      Animated.parallel(lift.map((v) => move(v, 0, 450))).start();
    }, 2200);
    later(() => setPhase('mix'), 2750);
    const swaps = 2 + round;
    for (let k = 0; k < swaps; k += 1)
      later(() => {
        const a = (k * 2 + round) % count;
        const b = (a + 1 + (k % (count - 1 || 1))) % count;
        const nextSlots = current.map((s) => (s === a ? b : s === b ? a : s));
        current = nextSlots;
        setSlots(nextSlots);
        const over = nextSlots.indexOf(b); // the cup now heading to slot b goes over the top
        const under = nextSlots.indexOf(a);
        Animated.parallel([
          ...nextSlots.map((s, i) => move(x[i]!, s * step, 800)),
          Animated.sequence([move(hop[over]!, -size * 0.35, 400), move(hop[over]!, 0, 400)]),
          Animated.sequence([move(hop[under]!, size * 0.18, 400), move(hop[under]!, 0, 400)]),
        ]).start();
      }, 3000 + k * 1050);
    later(() => {
      setPhase('pick');
      say('Which cup has the ball? Tap it!');
    }, 3000 + swaps * 1050 + 100);
    // once per round
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  const tap = (cup: number) => {
    if (phase !== 'pick' || lifted !== null) return;
    setLifted(cup);
    move(lift[cup]!, 1, 320).start();
    if (cup === 0) {
      setPhase('lift');
      cheer('chime');
      const line = PRAISE[round % PRAISE.length]!;
      say(line);
      later(onWin, pauseAfter(line) + 600);
    } else {
      miss();
      setWrongs((k) => k + 1);
      say(LOOK_AGAIN);
      later(() => move(lift[cup]!, 0, 320).start(() => setLifted(null)), 1000);
    }
  };

  // The ball is there only while the cups show it, come down over it, or the right cup lifts.
  const ballOut = phase === 'show' || phase === 'cover' || lifted === 0;
  return (
    <View style={{ width: n * step, height: size * 1.9 }}>
      {Array.from({ length: n }, (_, cup) => (
        <Animated.View
          key={cup}
          style={[styles.abs, { top: size * 0.7, transform: [{ translateX: x[cup]! }, { translateY: hop[cup]! }] }]}
        >
          {cup === 0 && ballOut ? (
            <View style={[styles.abs, { left: (size - ball) / 2, top: size * 0.9 - ball }]}>
              <Illustration slug="ball" size={ball} />
            </View>
          ) : null}
          <Animated.View style={{ transform: [{ translateY: lift[cup]!.interpolate({ inputRange: [0, 1], outputRange: [0, -rise] }) }] }}>
            <Pressable accessibilityRole="button" accessibilityLabel={`cup ${slots[cup]! + 1}`} onPress={() => tap(cup)}>
              {phase === 'pick' && wrongs >= GLOW_AFTER && cup === 0 ? <View style={[styles.cupGlow, { borderRadius: size }]} /> : null}
              <Illustration slug="magic_cup" size={size} />
            </Pressable>
          </Animated.View>
        </Animated.View>
      ))}
    </View>
  );
}

// --------------------------------------------------------------------------------------------
/** Pairs, face up: tap a card, then its twin. */
export function MemoryView({ items, say, onDone }: { items: string[]; say: Say; onDone: () => void }) {
  const cards = useMemo(() => {
    const all = items.flatMap((w, i) => [
      { id: `${i}a`, word: w },
      { id: `${i}b`, word: w },
    ]);
    // interleave so twins are never side by side
    return all.filter((_, i) => i % 2 === 0).concat(all.filter((_, i) => i % 2 === 1).reverse());
  }, [items]);
  const [matched, setMatched] = useState<string[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [touches, setTouches] = useState(0);
  const [wrongs, setWrongs] = useState(0);
  const later = useTimers();
  const finished = matched.length >= cards.length;
  const cue = useHandCue(touches, finished);
  const hintId = picked
    ? cards.find((c) => c.id !== picked && c.word === cards.find((k) => k.id === picked)?.word)?.id
    : cards.find((c) => !matched.includes(c.id))?.id;
  const tap = (id: string): Outcome => {
    setTouches((n) => n + 1);
    if (matched.includes(id) || id === picked) return;
    const card = cards.find((c) => c.id === id)!;
    if (!picked) {
      setPicked(id);
      playSound('plink');
      say(`${card.word}.`);
      return;
    }
    const first = cards.find((c) => c.id === picked)!;
    if (first.word === card.word) {
      cheer();
      const now = [...matched, picked, id];
      setMatched(now);
      setPicked(null);
      setWrongs(0);
      if (now.length >= cards.length) {
        say(PRAISE[3]!);
        later(onDone, pauseAfter(PRAISE[3]!));
      } else say(`Two ${card.word}! A pair!`);
      return 'right';
    }
    miss();
    setWrongs((n) => n + 1);
    setPicked(null);
    say(LOOK_AGAIN);
    return 'wrong';
  };
  return (
    <View style={styles.row}>
      {cards.map((c) => (
        <Tile
          key={c.id}
          label={c.word}
          selected={picked === c.id}
          done={matched.includes(c.id)}
          onPress={() => tap(c.id)}
          hand={cue.show && c.id === hintId}
          onHandDone={cue.done}
          glow={wrongs >= GLOW_AFTER && !!picked && c.id === hintId}
        >
          {/* one card is one sock: the twin makes the pair */}
          <Picture option={{ id: c.id, word: c.word, one: true }} size={86} />
        </Tile>
      ))}
    </View>
  );
}

// --------------------------------------------------------------------------------------------
/** A picture cut into pieces; tap each piece and it jumps into its place. */
export function JigsawView({ picture, pieces, say, onDone }: { picture: string; pieces: number; say: Say; onDone: () => void }) {
  const { width } = useWindowDimensions();
  const S = Math.min(260, width - 80);
  const cols = pieces <= 2 ? 2 : pieces <= 4 ? 2 : 3;
  const rows = Math.ceil(pieces / cols);
  const w = S / cols;
  const h = S / rows;
  const order = useMemo(() => Array.from({ length: pieces }, (_, i) => (i * 7 + 3) % pieces), [pieces]);
  const [placed, setPlaced] = useState<number[]>([]);
  const later = useTimers();
  const cue = useHandCue(placed.length, placed.length >= pieces);
  const piece = (i: number, scale = 1) => {
    const r = Math.floor(i / cols);
    const c = i % cols;
    return (
      <View style={{ width: w * scale, height: h * scale, overflow: 'hidden' }}>
        <View style={{ position: 'absolute', left: -c * w * scale, top: -r * h * scale }}>
          <Illustration slug={picture} size={S * scale} />
        </View>
      </View>
    );
  };
  return (
    <View style={styles.column}>
      <View style={[styles.board, { width: S + 6, height: rows * h + 6 }]}>
        {Array.from({ length: pieces }, (_, i) => (
          <View key={i} style={[styles.abs, styles.slot, { left: (i % cols) * w + 3, top: Math.floor(i / cols) * h + 3, width: w, height: h }]}>
            {placed.includes(i) ? piece(i) : null}
          </View>
        ))}
      </View>
      <View style={styles.row}>
        {order.map((i) =>
          placed.includes(i) ? null : (
            <Tile
              key={i}
              label={`piece ${i + 1}`}
              hand={cue.show && i === order.find((k) => !placed.includes(k))}
              onHandDone={cue.done}
              onPress={() => {
                playSound('pop');
                const now = [...placed, i];
                setPlaced(now);
                if (now.length >= pieces) {
                  gameFeel.cheer();
                  const line = `You made the ${picture}! ${PRAISE[2]}`;
                  say(line);
                  later(onDone, pauseAfter(line) + 300);
                }
                return 'right';
              }}
            >
              {piece(i, 0.6)}
            </Tile>
          ),
        )}
      </View>
    </View>
  );
}

// --------------------------------------------------------------------------------------------
/** Moves to copy: each step shows what to do with a ring that fills up, then the next. */
export function TimerView({
  steps,
  startAfter,
  say,
  onDone,
}: {
  steps: { say: string; option?: Option; seconds: number }[];
  /** Wait for the activity's opening line before the first move starts. */
  startAfter: number;
  say: Say;
  onDone: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [progress] = useState(() => new Animated.Value(0));
  const step = steps[index];
  useEffect(() => {
    if (!step) return;
    say(step.say);
    progress.setValue(0);
    const run = Animated.timing(progress, {
      toValue: 1,
      duration: step.seconds * 1000,
      delay: (index === 0 ? startAfter : 0) + pauseAfter(step.say),
      easing: Easing.linear,
      useNativeDriver: false,
    });
    run.start(({ finished }) => {
      if (!finished) return;
      if (index + 1 >= steps.length) onDone();
      else setIndex(index + 1);
    });
    return () => run.stop();
    // once per step
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);
  if (!step) return null;
  return (
    <View style={styles.column}>
      {step.option ? <Picture option={step.option} size={170} /> : <Illustration slug="hands_clap" size={170} />}
      <Text variant="title" center>
        {step.say}
      </Text>
      <View style={styles.track}>
        <Animated.View
          style={[styles.fill, { width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]}
        />
      </View>
      <RoundDots total={steps.length} current={index} />
    </View>
  );
}

// --------------------------------------------------------------------------------------------
/** A big button to clap along with a gentle beat. */
export function ClapView({ taps, sound, say, onDone }: { taps: number; sound: SoundName; say: Say; onDone: () => void }) {
  const [count, setCount] = useState(0);
  const [beat] = useState(() => new Animated.Value(1));
  const [sparkle, setSparkle] = useState(0);
  const later = useTimers();
  const done = count >= taps;
  const cue = useHandCue(count, done);
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(beat, { toValue: 1.12, duration: 300, useNativeDriver: true }),
        Animated.timing(beat, { toValue: 1, duration: 300, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [beat]);
  return (
    <View style={styles.column}>
      <Animated.View style={{ transform: [{ scale: beat }] }}>
        <Squishy
          accessibilityLabel="Clap"
          ground
          onPress={() => {
            if (done) return;
            playSound(sound);
            setSparkle((k) => k + 1);
            const n = count + 1;
            setCount(n);
            if (n >= taps) {
              gameFeel.cheer();
              say(PRAISE[1]!);
              later(onDone, pauseAfter(PRAISE[1]!));
            }
          }}
          rounded={100}
          lip="#E0892A"
          sparkle={sparkle}
          faceStyle={styles.clap}
        >
          <Illustration slug="hands_clap" size={150} />
        </Squishy>
        {cue.show && !done ? <PointerHand onDone={cue.done} /> : null}
      </Animated.View>
      <View style={styles.row}>
        {Array.from({ length: taps }, (_, i) => (
          <View key={i} style={[styles.dotSmall, i < count && styles.dotOn]} />
        ))}
      </View>
    </View>
  );
}

// --------------------------------------------------------------------------------------------
const INKS = ['#FF6B6B', '#5BC0EB', '#7BD389', '#FFC93C', '#9B5DE5'];

/**
 * Finger drawing. With a glyph it is tracing: the big faint letter sits underneath and the tick
 * appears once enough of it has been drawn over. Without one it is free painting.
 */
export function DrawView({ glyph, say, onDone }: { glyph?: string; say: Say; onDone: () => void }) {
  const { width } = useWindowDimensions();
  const S = Math.min(320, width - 48);
  const [paths, setPaths] = useState<{ d: string; color: string }[]>([]);
  const [ink, setInk] = useState(INKS[0]!);
  // The gesture handlers are made once, so they read the colour from this box, not from state.
  const [pen] = useState(() => ({ ink: INKS[0]! }));
  const [length, setLength] = useState(0);
  const [live, setLive] = useState<string>('');
  const strokes = strokesFor(glyph);
  const k = S / 100;
  // A traced letter is done once about two thirds of its length has been drawn (at least half the
  // canvas, so a short letter like l still needs a real line); free painting needs a bit of colour.
  const enough = length > (strokes ? Math.max(S * 0.5, letterLength(strokes) * k * 0.7) : S * (glyph ? 1.4 : 0.8));
  const hand = strokes ? firstMove(strokes) : undefined;
  const cue = useHandCue(paths.length, paths.length > 0);
  const [pan] = useState(() => {
    let d = '';
    let lastX = 0;
    let lastY = 0;
    let run = 0;
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => {
        lastX = e.nativeEvent.locationX;
        lastY = e.nativeEvent.locationY;
        d = `M${lastX.toFixed(0)} ${lastY.toFixed(0)}`;
        run = 0;
        setLive(d);
      },
      onPanResponderMove: (e) => {
        const x = e.nativeEvent.locationX;
        const y = e.nativeEvent.locationY;
        const step = Math.hypot(x - lastX, y - lastY);
        if (step < 3) return;
        run += step;
        lastX = x;
        lastY = y;
        d += ` L${x.toFixed(0)} ${y.toFixed(0)}`;
        setLive(d);
      },
      onPanResponderRelease: () => {
        const done = d;
        const add = run;
        setLive('');
        if (done.includes('L')) {
          setPaths((ps) => [...ps.slice(-40), { d: done, color: pen.ink }]);
          setLength((l) => l + add);
        }
      },
    });
  });
  useEffect(() => {
    if (enough) say(glyph ? `You drew ${glyph}! Tap the green tick.` : 'Beautiful! Tap the green tick.');
    // once, when enough is drawn
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enough]);
  return (
    <View style={styles.column}>
      <View style={[styles.canvas, { width: S, height: S }]} {...pan.panHandlers}>
        <Svg width={S} height={S}>
          {strokes ? (
            <G scale={k}>
              {/* A wide grey path with an edge, a dashed centre line, and a green dot where to start. */}
              {strokes.map((s, i) => (
                <Path key={`e${i}`} d={strokePath(s)} stroke="#C9CDD3" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              ))}
              {strokes.map((s, i) => (
                <Path key={`f${i}`} d={strokePath(s)} stroke="#EEF0F3" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              ))}
              {strokes.map((s, i) => (
                <Path key={`c${i}`} d={strokePath(s)} stroke="#AEB4BC" strokeWidth={1.2} strokeDasharray="2.5 3.5" strokeLinecap="round" fill="none" />
              ))}
              <Circle cx={strokes[0]![0]![0]} cy={strokes[0]![0]![1]} r={8.5} fill="#7BD389" opacity={0.35} />
              <Circle cx={strokes[0]![0]![0]} cy={strokes[0]![0]![1]} r={5.5} fill="#7BD389" stroke="#FFFFFF" strokeWidth={1.5} />
            </G>
          ) : glyph ? (
            <>
              {/* Any other sign: the outline is drawn under the fill, so the font's inner overlaps stay hidden. */}
              <SvgText x={S / 2} y={S * 0.8} fontSize={S * 0.85} fontWeight="bold" fill="#C9CDD3" stroke="#C9CDD3" strokeWidth={6} textAnchor="middle">
                {glyph}
              </SvgText>
              <SvgText x={S / 2} y={S * 0.8} fontSize={S * 0.85} fontWeight="bold" fill="#E6E8EC" textAnchor="middle">
                {glyph}
              </SvgText>
            </>
          ) : null}
          {paths.map((p, i) => (
            <Path key={i} d={p.d} stroke={p.color} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          ))}
          {live ? <Path d={live} stroke={ink} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" fill="none" /> : null}
        </Svg>
        {cue.show ? (
          <View
            pointerEvents="none"
            style={[styles.abs, hand ? { left: hand.start[0] * k, top: hand.start[1] * k } : { left: S / 2, top: S * 0.22 }, { width: 0, height: 0 }]}
          >
            <PointerHand drag={hand ? { dx: hand.move[0] * k, dy: hand.move[1] * k } : { dx: 0, dy: S * 0.5 }} onDone={cue.done} />
          </View>
        ) : null}
      </View>
      <View style={styles.row}>
        {INKS.map((c) => (
          <Pressable
            key={c}
            accessibilityRole="button"
            accessibilityLabel={`colour ${c}`}
            onPress={() => {
              pen.ink = c;
              setInk(c);
            }}
            style={[styles.inkPot, { backgroundColor: c }, ink === c && styles.selected]}
          />
        ))}
        <Squishy
          accessibilityLabel="Done"
          onPress={() => {
            if (enough) {
              cheer('chime');
              onDone();
            } else say(glyph ? 'Keep drawing over the letter!' : 'Draw a little more!');
          }}
          rounded={touch.child / 2}
          glow={enough}
          faceStyle={[styles.tick, !enough && styles.dim]}
        >
          <Illustration slug="check" size={56} />
        </Squishy>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  column: { alignItems: 'center', gap: spacing.lg },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'center', alignItems: 'center' },
  center: { alignItems: 'center', gap: spacing.xs },
  abs: { position: 'absolute' },
  tile: { minWidth: touch.child, minHeight: touch.child, padding: spacing.sm },
  selected: { borderColor: colors.primary, borderWidth: 4 },
  bin: { alignItems: 'center', minWidth: 120 },
  binSmall: { minWidth: 96 },
  binItems: { flexDirection: 'row', flexWrap: 'wrap', gap: 2, maxWidth: 130, minHeight: 36, justifyContent: 'center' },
  binRow: { alignItems: 'flex-start' },
  field: { alignSelf: 'center' },
  // A see-through dashed ring: the box, bed or table under it stays visible.
  spot: {
    width: touch.child,
    height: touch.child,
    borderWidth: 4,
    borderStyle: 'dashed',
    borderColor: colors.primary,
    backgroundColor: 'rgba(255, 201, 60, 0.16)',
  },
  board: { borderWidth: 3, borderColor: colors.border, borderRadius: radius.md, backgroundColor: '#F4F5F7' },
  slot: { borderWidth: 1, borderColor: '#D9DCE1', borderStyle: 'dashed', overflow: 'hidden' },
  track: { width: 240, height: 18, borderRadius: 9, backgroundColor: '#ECEEF1', overflow: 'hidden' },
  fill: { height: 18, backgroundColor: colors.success },
  clap: { width: 200, height: 200, borderWidth: 5, borderColor: colors.primary },
  dotSmall: { width: 18, height: 18, borderRadius: 9, backgroundColor: '#ECEEF1' },
  dotOn: { backgroundColor: colors.primary },
  canvas: { borderRadius: radius.lg, borderWidth: 4, borderColor: colors.border, backgroundColor: colors.surface, overflow: 'hidden' },
  inkPot: { width: 52, height: 52, borderRadius: 26, borderWidth: 3, borderColor: colors.ink },
  tick: { width: touch.child, height: touch.child, borderWidth: 4, borderColor: colors.success },
  cupGlow: {
    position: 'absolute',
    left: -8,
    right: -8,
    top: -8,
    bottom: -8,
    borderRadius: CUP,
    backgroundColor: 'rgba(255, 214, 64, 0.5)',
    borderWidth: 4,
    borderColor: '#FFD23F',
  },
  dim: { opacity: 0.35 },
});
