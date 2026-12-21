import { Illustration } from '@tinytrails/art';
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
import Svg, { Path, Text as SvgText } from 'react-native-svg';
import { Text } from '@/components/ui';
import { playSound, type SoundName } from '@/features/audio/sounds';
import { colors, radius, spacing, touch } from '@/theme/tokens';
import type { Option, PositionWord } from './derive';
import { GhostHand } from './Ghost';
import { LOOK_AGAIN, NUMBER_WORDS, PRAISE } from './howto';
import { Picture } from './Picture';
import { IDLE_REPEAT_MS, pauseAfter, useTimers } from './RoundsView';

type Say = (t: string) => void;

/** True once `ms` pass with no change to `bump`: used to show the ghost hand once. */
function useIdle(bump: unknown, ms = IDLE_REPEAT_MS) {
  const [idleFor, setIdleFor] = useState<unknown>(Symbol('none'));
  useEffect(() => {
    const id = setTimeout(() => setIdleFor(bump), ms);
    return () => clearTimeout(id);
  }, [bump, ms]);
  return idleFor === bump;
}

function Tile({
  children,
  onPress,
  selected,
  done,
  label,
  size,
  ghost,
}: {
  children: React.ReactNode;
  onPress: () => void;
  selected?: boolean;
  done?: boolean;
  label: string;
  size?: number;
  ghost?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.tile,
        size ? { minWidth: size, minHeight: size } : null,
        selected && styles.selected,
        done && styles.done,
        pressed && styles.pressed,
      ]}
    >
      {children}
      {ghost ? <GhostHand /> : null}
    </Pressable>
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
  items: { option: Option; bin: string }[];
  bins: Option[];
  say: Say;
  onDone: () => void;
}) {
  const [placed, setPlaced] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [touches, setTouches] = useState(0);
  const later = useTimers();
  const idle = useIdle(touches);
  const next = items.findIndex((_, i) => !placed.includes(i));
  const finished = placed.length >= items.length;

  const tapItem = (i: number) => {
    setTouches((n) => n + 1);
    if (finished || placed.includes(i)) return;
    setPicked(i);
    say(`${nameOf(items[i]!.option)}.`);
  };
  const tapBin = (bin: Option) => {
    setTouches((n) => n + 1);
    if (finished) return;
    if (picked === null) {
      say('Tap a picture first.');
      return;
    }
    if (items[picked]!.bin !== bin.id) {
      say(LOOK_AGAIN);
      return;
    }
    playSound('pop');
    const now = [...placed, picked];
    setPlaced(now);
    setPicked(null);
    if (now.length >= items.length) {
      say(PRAISE[2]!);
      later(onDone, pauseAfter(PRAISE[2]!));
    } else say(bin.label ? `${bin.label}!` : PRAISE[0]!);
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
              ghost={idle && picked === null && i === next}
            >
              <Picture option={{ ...it.option, label: undefined }} size={78} />
            </Tile>
          ),
        )}
      </View>
      <View style={styles.row}>
        {bins.map((b) => (
          <Tile
            key={b.id}
            label={b.label ?? b.word ?? 'basket'}
            onPress={() => tapBin(b)}
            ghost={idle && picked !== null && items[picked]?.bin === b.id}
          >
            <View style={styles.bin}>
              <Picture option={b} size={84} />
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
  const later = useTimers();
  const idle = useIdle(touches);
  const rightPot = pots.find((p) => p.word === answer) ?? pots[0];

  const tapPicture = () => {
    setTouches((n) => n + 1);
    if (won) return;
    if (!pot) {
      say('Tap a paint pot first.');
      return;
    }
    playSound('pop');
    setPainted(pot.color ?? null);
    if (!answer || pot.word === answer) {
      setWon(true);
      say(yes);
      later(onDone, pauseAfter(yes) + 600);
    } else say(no);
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
              say(`${p.word}!`);
            }}
            ghost={idle && !pot && p.id === rightPot?.id}
          >
            <Picture option={p} size={70} />
          </Tile>
        ))}
      </View>
      <Tile label={picture} onPress={tapPicture} ghost={idle && !!pot && !won}>
        {won ? (
          <Picture option={{ id: 'done', word: picture }} size={200} />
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
  const idle = useIdle(eaten.length);
  const done = eaten.length >= target;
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
                  say(full);
                  later(onDone, pauseAfter(`${n}`) + pauseAfter(full));
                }
              }}
              ghost={idle && !done && i === nextFood}
            >
              <Picture option={{ id: `f${i}`, word: food }} size={64} />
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
  in: { x: 150, y: 160 },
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
  const later = useTimers();
  const idle = useIdle(`${index}-${String(busy)}`);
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
  const tap = (w: PositionWord) => {
    if (busy) return;
    if (w !== round.word) {
      say(LOOK_AGAIN);
      return;
    }
    playSound('pop');
    setAt(w);
    setBusy(true);
    say(round.after);
    later(() => {
      setBusy(false);
      if (index + 1 >= rounds.length) onDone();
      else setIndex(index + 1);
    }, pauseAfter(round.after));
  };
  const moverAt = at ? SPOT[at] : { x: 40, y: 40 };
  return (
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
        <Pressable
          key={w}
          accessibilityRole="button"
          accessibilityLabel={w}
          onPress={() => tap(w)}
          style={[styles.abs, styles.spot, { left: SPOT[w].x - touch.child / 2, top: SPOT[w].y - touch.child / 2 }]}
        >
          {idle && !busy && w === round.word ? <GhostHand size={56} /> : null}
        </Pressable>
      ))}
      {!at || !SPOT[at].behind ? (
        <View pointerEvents="none" style={[styles.abs, { left: moverAt.x - 32, top: moverAt.y - 32 }]}>
          <Picture option={{ id: 'm', word: mover }} size={64} />
        </View>
      ) : null}
    </View>
  );
}

// --------------------------------------------------------------------------------------------
const CUP = 96;

/** The ball hides under a cup, the cups swap slowly, the child taps the cup with the ball. */
export function CupsView({ cupsPerRound, say, onDone }: { cupsPerRound: number[]; say: Say; onDone: () => void }) {
  const [round, setRound] = useState(0);
  return (
    <CupsRound
      key={round}
      count={cupsPerRound[round] ?? 2}
      round={round}
      say={say}
      onWin={() => (round + 1 >= cupsPerRound.length ? onDone() : setRound(round + 1))}
    />
  );
}

/** One round of the cups game: show the ball, cover it, swap, then the child picks. */
function CupsRound({ count, round, say, onWin }: { count: number; round: number; say: Say; onWin: () => void }) {
  const n = count;
  // slots[cup] = where that cup is now; the ball is under cup 0.
  const [slots, setSlots] = useState<number[]>(() => Array.from({ length: n }, (_, i) => i));
  const [phase, setPhase] = useState<'show' | 'mix' | 'pick' | 'lift'>('show');
  const [lifted, setLifted] = useState<number | null>(null);
  const [x] = useState(() => Array.from({ length: n }, (_, i) => new Animated.Value(i * (CUP + 16))));
  const later = useTimers();

  useEffect(() => {
    const start = Array.from({ length: count }, (_, i) => i);
    if (round > 0) say('Watch the ball!');
    // Show the ball, cover it, then swap cups a few times.
    let current = start;
    later(() => setPhase('mix'), 1800);
    const swaps = 2 + round;
    for (let k = 0; k < swaps; k += 1)
      later(() => {
        const a = (k * 2 + round) % count;
        const b = (a + 1 + (k % (count - 1 || 1))) % count;
        const nextSlots = current.map((s) => (s === a ? b : s === b ? a : s));
        current = nextSlots;
        setSlots(nextSlots);
        Animated.parallel(
          nextSlots.map((s, i) =>
            Animated.timing(x[i]!, { toValue: s * (CUP + 16), duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
          ),
        ).start();
      }, 2300 + k * 900);
    later(() => {
      setPhase('pick');
      say('Which cup has the ball? Tap it!');
    }, 2300 + swaps * 900 + 200);
    // once per round
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  const tap = (cup: number) => {
    if (phase !== 'pick') return;
    setLifted(cup);
    if (cup === 0) {
      setPhase('lift');
      playSound('pop');
      const line = PRAISE[round % PRAISE.length]!;
      say(line);
      later(onWin, pauseAfter(line) + 400);
    } else {
      say(LOOK_AGAIN);
      later(() => setLifted(null), 900);
    }
  };

  return (
    <View style={{ width: n * (CUP + 16), height: CUP * 2 }}>
      {Array.from({ length: n }, (_, cup) => {
        const up = phase === 'show' || lifted === cup;
        return (
          <Animated.View key={cup} style={[styles.abs, { top: CUP * 0.6, transform: [{ translateX: x[cup]! }] }]}>
            {cup === 0 ? (
              <View style={[styles.abs, { left: CUP / 2 - 26, top: CUP - 50 }]}>
                <Illustration slug="ball" size={52} />
              </View>
            ) : null}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`cup ${slots[cup]! + 1}`}
              onPress={() => tap(cup)}
              style={{ transform: [{ translateY: up ? -CUP * 0.6 : 0 }] }}
            >
              <View style={styles.upsideDown}>
                <Illustration slug="cup" size={CUP} />
              </View>
            </Pressable>
          </Animated.View>
        );
      })}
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
  const later = useTimers();
  const idle = useIdle(matched.length + (picked ? 0.5 : 0));
  const hintId = picked
    ? cards.find((c) => c.id !== picked && c.word === cards.find((k) => k.id === picked)?.word)?.id
    : cards.find((c) => !matched.includes(c.id))?.id;
  const tap = (id: string) => {
    if (matched.includes(id) || id === picked) return;
    const card = cards.find((c) => c.id === id)!;
    if (!picked) {
      setPicked(id);
      say(`${card.word}.`);
      return;
    }
    const first = cards.find((c) => c.id === picked)!;
    if (first.word === card.word) {
      playSound('pop');
      const now = [...matched, picked, id];
      setMatched(now);
      setPicked(null);
      if (now.length >= cards.length) {
        say(PRAISE[3]!);
        later(onDone, pauseAfter(PRAISE[3]!));
      } else say(`Two ${card.word}! A pair!`);
    } else {
      setPicked(null);
      say(LOOK_AGAIN);
    }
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
          ghost={idle && c.id === hintId}
        >
          <Picture option={{ id: c.id, word: c.word }} size={86} />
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
  const idle = useIdle(placed.length);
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
              ghost={idle && i === order.find((k) => !placed.includes(k))}
              onPress={() => {
                playSound('pop');
                const now = [...placed, i];
                setPlaced(now);
                if (now.length >= pieces) {
                  const line = `You made the ${picture}! ${PRAISE[2]}`;
                  say(line);
                  later(onDone, pauseAfter(line) + 300);
                }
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
      <Text variant="caption">{`${index + 1} / ${steps.length}`}</Text>
    </View>
  );
}

// --------------------------------------------------------------------------------------------
/** A big button to clap along with a gentle beat. */
export function ClapView({ taps, sound, say, onDone }: { taps: number; sound: SoundName; say: Say; onDone: () => void }) {
  const [count, setCount] = useState(0);
  const [beat] = useState(() => new Animated.Value(1));
  const later = useTimers();
  const idle = useIdle(count);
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
  const done = count >= taps;
  return (
    <View style={styles.column}>
      <Animated.View style={{ transform: [{ scale: beat }] }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clap"
          onPress={() => {
            if (done) return;
            playSound(sound);
            const n = count + 1;
            setCount(n);
            if (n >= taps) {
              say(PRAISE[1]!);
              later(onDone, pauseAfter(PRAISE[1]!));
            }
          }}
          style={styles.clap}
        >
          <Illustration slug="hands_clap" size={150} />
          {idle && !done ? <GhostHand /> : null}
        </Pressable>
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
  const enough = length > S * (glyph ? 1.4 : 0.8);
  const idle = useIdle(paths.length);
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
          {glyph ? (
            <SvgText x={S / 2} y={S * 0.8} fontSize={S * 0.85} fontWeight="bold" fill="#E6E8EC" stroke="#C9CDD3" strokeWidth={3} textAnchor="middle">
              {glyph}
            </SvgText>
          ) : null}
          {paths.map((p, i) => (
            <Path key={i} d={p.d} stroke={p.color} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          ))}
          {live ? <Path d={live} stroke={ink} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" fill="none" /> : null}
        </Svg>
        {idle && paths.length === 0 ? (
          <View pointerEvents="none" style={[styles.abs, { left: S / 2 - 20, top: S * 0.2 }]}>
            <GhostHand />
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
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Done"
          accessibilityState={{ disabled: !enough }}
          onPress={() => (enough ? onDone() : say(glyph ? 'Keep drawing over the letter!' : 'Draw a little more!'))}
          style={[styles.tick, !enough && styles.dim]}
        >
          <Illustration slug="check" size={56} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  column: { alignItems: 'center', gap: spacing.lg },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'center', alignItems: 'center' },
  center: { alignItems: 'center', gap: spacing.xs },
  abs: { position: 'absolute' },
  tile: {
    minWidth: touch.child,
    minHeight: touch.child,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 4,
    borderColor: colors.border,
    padding: spacing.sm,
  },
  selected: { borderColor: colors.primary, borderWidth: 5, transform: [{ scale: 1.06 }] },
  done: { borderColor: colors.success, opacity: 0.45 },
  pressed: { opacity: 0.85 },
  bin: { alignItems: 'center', minWidth: 120 },
  binItems: { flexDirection: 'row', flexWrap: 'wrap', gap: 2, maxWidth: 130, justifyContent: 'center' },
  field: { alignSelf: 'center' },
  spot: {
    width: touch.child,
    height: touch.child,
    borderRadius: touch.child / 2,
    borderWidth: 4,
    borderStyle: 'dashed',
    borderColor: colors.primary,
    backgroundColor: '#FFF4E099',
  },
  board: { borderWidth: 3, borderColor: colors.border, borderRadius: radius.md, backgroundColor: '#F4F5F7' },
  slot: { borderWidth: 1, borderColor: '#D9DCE1', borderStyle: 'dashed', overflow: 'hidden' },
  track: { width: 240, height: 18, borderRadius: 9, backgroundColor: '#ECEEF1', overflow: 'hidden' },
  fill: { height: 18, backgroundColor: colors.success },
  clap: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: colors.surface,
    borderWidth: 5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotSmall: { width: 18, height: 18, borderRadius: 9, backgroundColor: '#ECEEF1' },
  dotOn: { backgroundColor: colors.primary },
  canvas: { borderRadius: radius.lg, borderWidth: 4, borderColor: colors.border, backgroundColor: colors.surface, overflow: 'hidden' },
  inkPot: { width: 52, height: 52, borderRadius: 26, borderWidth: 3, borderColor: colors.ink },
  tick: {
    width: touch.child,
    height: touch.child,
    borderRadius: touch.child / 2,
    borderWidth: 4,
    borderColor: colors.success,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dim: { opacity: 0.35 },
  upsideDown: { transform: [{ scaleY: -1 }] },
});
