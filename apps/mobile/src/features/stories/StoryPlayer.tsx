import { Illustration } from '@tinytrails/art';
import type { StoryItem } from '@tinytrails/content';
import { Image } from 'expo-image';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMute } from '@/features/audio/mute';
import { playSound } from '@/features/audio/sounds';
import { MuteButton } from '@/features/level1/Controls';
import { CornerBuddy, WinBurst } from '@/features/level1/game/Buddy';
import { gameFeel, useGameFeel } from '@/features/level1/game/feel';
import { Squishy } from '@/features/level1/game/Squishy';
import { LOOK_AGAIN, PRAISE } from '@/features/level1/howto';
import { ToffeeArt } from '@/features/rewards/ToffeeArt';
import { useVoice } from '@/features/voice/useVoice';
import { colors, fonts, radius, shadows, spacing } from '@/theme/tokens';
import type { StoryArt } from './art.generated';
import { SceneEffects } from './Effects';
import { pauseTune, playTune, stopTune } from './music';
import { lineLength, narrate, readingSeconds } from './narrator';
import { SingClock, sceneLengths, singSteps, singTrackFor, stepAt } from './singalong';
import { pauseSong, playSong, songTime, stopSong } from './song';
import { buddyInScene, sceneEffect, sceneLines } from './staging';

type Phase =
  | { kind: 'play'; scene: number; line: number }
  | { kind: 'question' }
  | { kind: 'won' }
  | { kind: 'end' };

const START: Phase = { kind: 'play', scene: 0, line: 0 };
/** Wrong taps on the end question before the right answer glows. */
const GLOW_AFTER = 2;
const WIN_MS = 1600;

/** Seconds a scene stays up: its lines (with the pause after each) and a breath at the end. */
export function sceneSeconds(lines: string[], hold = 2): number {
  if (lines.length === 0) return hold;
  return lines.reduce((s, l) => s + lineLength(l) + 0.35, 0) + 0.8;
}

/** The answer choices on screen: the written order (answer first) mixed per item and per replay. */
export function choiceOrder(item: StoryItem, round: number): string[] {
  const seed = [...item.id].reduce((n, c) => n + c.charCodeAt(0), 0) + round;
  const out = [...item.question.choices];
  const shift = seed % out.length;
  return [...out.slice(shift), ...out.slice(0, shift)];
}

/** The scene picture, drifting and zooming gently (in on one scene, out on the next, so it never jumps). */
function ScenePicture({ source, scene, seconds, paused }: { source: StoryArt['scenes'][number]; scene: number; seconds: number; paused: boolean }) {
  const [t] = useState(() => new Animated.Value(0));
  const shown = useRef(-1);
  useEffect(() => {
    if (shown.current !== scene) {
      shown.current = scene;
      t.setValue(0);
    }
    if (paused) {
      t.stopAnimation();
      return;
    }
    let anim: Animated.CompositeAnimation | null = null;
    t.stopAnimation((v) => {
      anim = Animated.timing(t, { toValue: 1, duration: Math.max(200, (1 - v) * seconds * 1000), easing: Easing.inOut(Easing.quad), useNativeDriver: true });
      anim.start();
    });
    return () => anim?.stop();
  }, [scene, paused, seconds, t]);
  const odd = scene % 2 === 1;
  const span = (a: number, b: number) => t.interpolate({ inputRange: [0, 1], outputRange: odd ? [b, a] : [a, b] });
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ scale: span(1.02, 1.1) }, { translateX: span(0, scene % 4 < 2 ? -8 : 8) }, { translateY: span(0, -6) }] }]}>
      <Image source={source} style={StyleSheet.absoluteFill} contentFit="cover" transition={{ duration: 450, effect: 'cross-dissolve' }} />
    </Animated.View>
  );
}

/** The child's own buddy joining a scene from the bottom left, waving. */
function BuddyPop({ buddy, size }: { buddy: string; size: number }) {
  const [t] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const a = Animated.sequence([
      Animated.spring(t, { toValue: 1, friction: 5, tension: 70, useNativeDriver: true }),
      Animated.timing(t, { toValue: 1.4, duration: 450, useNativeDriver: true }),
      Animated.timing(t, { toValue: 1, duration: 450, useNativeDriver: true }),
      Animated.timing(t, { toValue: 1.4, duration: 450, useNativeDriver: true }),
      Animated.timing(t, { toValue: 1, duration: 450, useNativeDriver: true }),
    ]);
    a.start();
    return () => a.stop();
  }, [t]);
  return (
    <Animated.View
      pointerEvents="none"
      testID="story-buddy"
      style={[
        styles.buddy,
        {
          transformOrigin: '50% 100%',
          transform: [
            { translateY: t.interpolate({ inputRange: [0, 1, 1.4], outputRange: [size, 0, 0], extrapolate: 'clamp' }) },
            { rotate: t.interpolate({ inputRange: [0, 1, 1.4], outputRange: ['0deg', '0deg', '-8deg'] }) },
          ],
        },
      ]}
    >
      <Illustration slug={`buddy_${buddy}`} size={size} />
    </Animated.View>
  );
}

/**
 * The line being said or sung, with the words lighting up as they come (read-along for grown-ups).
 * Sung lines light each word on its note (`times`, seconds of music on `clock`); spoken ones at an
 * even pace over `seconds`.
 */
function Caption({
  line,
  seconds,
  paused,
  times,
  clock,
}: {
  line: string;
  seconds: number;
  paused: boolean;
  times?: readonly number[];
  clock?: SingClock;
}) {
  const timed = Boolean(times && clock);
  const words = useMemo(() => line.split(/\s+/).filter(Boolean), [line]);
  const [lit, setLit] = useState(0);
  useEffect(() => {
    if (timed || paused || lit >= words.length) return;
    const step = (seconds * 900) / Math.max(1, words.length);
    const id = setTimeout(() => setLit((n) => n + 1), step);
    return () => clearTimeout(id);
  }, [lit, paused, seconds, words.length, timed]);
  useEffect(() => {
    if (!times || !clock || paused) return;
    let id: ReturnType<typeof setTimeout> | null = null;
    const tick = () => {
      const t = clock.now();
      const n = times.filter((w) => w <= t + 0.03).length;
      setLit(n);
      const next = times[n];
      if (next !== undefined) id = setTimeout(tick, Math.max(16, (next - t) * 1000 + 10));
    };
    id = setTimeout(tick, 0);
    return () => {
      if (id) clearTimeout(id);
    };
  }, [times, clock, paused]);
  return (
    <Text style={styles.caption} accessibilityLiveRegion="polite" testID="story-caption">
      {words.map((w, i) => (
        <Text key={i} style={i < lit ? styles.wordLit : styles.word}>
          {w}
          {i < words.length - 1 ? ' ' : ''}
        </Text>
      ))}
    </Text>
  );
}

function RoundIcon({ icon, label, size, onPress, testID }: { icon: string; label: string; size: number; onPress: () => void; testID?: string }) {
  return (
    <Squishy
      onPress={onPress}
      accessibilityLabel={label}
      rounded={size / 2}
      face="#FFF6E5"
      lip="#E8C79A"
      testID={testID}
      faceStyle={{ width: size, height: size }}
      slop={Math.max(6, Math.ceil((88 - size) / 2))}
    >
      <Illustration slug={icon} size={size * 0.72} />
    </Squishy>
  );
}

export interface StoryPlayerProps {
  item: StoryItem;
  art: StoryArt;
  buddy: string;
  onBack: () => void;
  /** Watched to the end (before the question). */
  onFinished: () => void;
  /** The end question answered; returns true if it earned this item's toffee. */
  onAnswered: () => boolean;
}

/**
 * A rhyme or story as an animated picture book: each scene's picture drifts gently while its
 * lines are spoken and lit up word by word, then a two-picture question, then a little party.
 * Rhymes are sung along instead: their music plays (no voice) and each word lights up on its note
 * (singalong.ts). Pause and play again at any time; nothing is ever wrong.
 */
export function StoryPlayer({ item, art, buddy, onBack, onFinished, onAnswered }: StoryPlayerProps) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { say, sayNow } = useVoice();
  const lines = useMemo(() => sceneLines(item), [item]);
  const [phase, setPhase] = useState<Phase>(START);
  const [paused, setPaused] = useState(false);
  const [round, setRound] = useState(0);
  const [misses, setMisses] = useState(0);
  const [wobble, setWobble] = useState<Record<string, number>>({});
  const [sparkle, setSparkle] = useState(0);
  const [toffee, setToffee] = useState(false);
  const [picked, setPicked] = useState(false);
  const rhyme = item.kind === 'rhyme';
  // A rhyme's sing-along music, and when each of its lines comes in it.
  const song = rhyme ? singTrackFor(item.id) : undefined;
  const steps = useMemo(() => (song ? singSteps(item, song) : []), [item, song]);
  const [clock] = useState(() => new SingClock());
  // The parent's callbacks, kept current without restarting the line being said.
  const finished = useRef(onFinished);
  useEffect(() => {
    finished.current = onFinished;
  });

  useEffect(() => {
    useGameFeel.getState().reset();
    return () => {
      stopTune();
      stopSong();
    };
  }, []);

  // A rhyme's music plays while it is on; the words keep time on the clock even with the sound
  // off, and turning the sound back on picks the music up where the words are. (A rhyme with no
  // music yet has the soft music-box tune under it.)
  const playing = phase.kind === 'play' && !paused;
  const muted = useMute((s) => s.muted);
  useEffect(() => {
    if (!rhyme) return;
    if (song) {
      if (!playing) {
        clock.pause();
        pauseSong();
        return;
      }
      clock.start();
      if (muted) pauseSong();
      else playSong(song.audio, clock.now());
      return;
    }
    if (playing && !muted) playTune();
    else pauseTune();
  }, [rhyme, song, clock, playing, muted]);

  // Say the current line; when it is over, move on (next line, next scene, then the question).
  // A sung rhyme moves on with its music instead.
  useEffect(() => {
    if (phase.kind !== 'play' || paused) return;
    const { scene, line } = phase;
    if (song) {
      const here = steps.findIndex((s) => s.scene === scene && s.line === line);
      const nextAt = steps[here + 1]?.at ?? song.seconds;
      const id = setTimeout(
        () => {
          const heard = songTime();
          if (heard !== null) clock.sync(heard);
          const t = clock.now();
          if (t >= song.seconds - 0.05) {
            finished.current();
            setPhase({ kind: 'question' });
            return;
          }
          const step = stepAt(steps, t);
          setPhase({ kind: 'play', scene: step.scene, line: step.line });
        },
        Math.max(30, (nextAt - clock.now()) * 1000 + 20),
      );
      return () => clearTimeout(id);
    }
    const sceneLinesNow = lines[scene] ?? [];
    const advance = () => {
      if (line + 1 < sceneLinesNow.length) setPhase({ kind: 'play', scene, line: line + 1 });
      else if (scene + 1 < lines.length) setPhase({ kind: 'play', scene: scene + 1, line: 0 });
      else {
        finished.current();
        setPhase({ kind: 'question' });
      }
    };
    const text = sceneLinesNow[line];
    if (text === undefined) {
      const id = setTimeout(advance, (item.scenes[scene]?.holdSeconds ?? 2) * 1000);
      return () => clearTimeout(id);
    }
    // A short breath before the very first line, so the first picture is seen first. Rhymes are
    // never read out by the recorded (AI) voice: one with no music yet keeps its reading time.
    let stop: (() => void) | null = null;
    const first = scene === 0 && line === 0;
    const id = setTimeout(
      () => {
        if (rhyme) {
          const quiet = setTimeout(advance, readingSeconds(text) * 1000);
          stop = () => clearTimeout(quiet);
        } else stop = narrate(text, advance);
      },
      first ? 900 : 0,
    );
    return () => {
      clearTimeout(id);
      stop?.();
    };
  }, [phase, paused, lines, item, song, steps, clock, rhyme]);

  // Ask the question when it comes up.
  useEffect(() => {
    if (phase.kind === 'question') sayNow(item.question.prompt);
  }, [phase.kind, item.question.prompt, sayNow]);

  // After the party, the end card.
  useEffect(() => {
    if (phase.kind !== 'won') return;
    const id = setTimeout(() => setPhase({ kind: 'end' }), WIN_MS);
    return () => clearTimeout(id);
  }, [phase.kind]);

  const replay = () => {
    clock.reset();
    if (song && phase.kind === 'play') {
      clock.start();
      if (!muted) playSong(song.audio, 0);
    }
    setRound((r) => r + 1);
    setMisses(0);
    setToffee(false);
    setPicked(false);
    setPaused(false);
    useGameFeel.getState().reset();
    setPhase({ kind: 'play', scene: 0, line: 0 });
  };

  const choose = (choice: string) => {
    if (phase.kind !== 'question' || picked) return;
    if (choice === item.question.answer) {
      setPicked(true);
      playSound('chime');
      gameFeel.cheer();
      setSparkle((n) => n + 1);
      say(PRAISE[round % PRAISE.length] ?? 'Yes!');
      setToffee(onAnswered());
      setTimeout(() => {
        playSound('tada');
        setPhase({ kind: 'won' });
      }, 700);
    } else {
      playSound('boop');
      gameFeel.hmm();
      setMisses((n) => n + 1);
      setWobble((w) => ({ ...w, [choice]: (w[choice] ?? 0) + 1 }));
      say(LOOK_AGAIN);
    }
  };

  // Sizes: the picture (4:5) takes what the controls and caption leave over.
  const reserved = insets.top + insets.bottom + 92 + 128 + 120;
  const pictureW = Math.min(width - spacing.lg * 2, Math.max(200, (height - reserved) * 0.8));
  const pictureH = pictureW * 1.25;

  const header = (
    <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
      <RoundIcon icon="back" label="Back to stories" size={64} onPress={onBack} testID="story-back" />
      <Text style={styles.title} numberOfLines={2}>
        {item.title}
      </Text>
      <MuteButton size={64} />
    </View>
  );

  if (phase.kind === 'question' || phase.kind === 'won') {
    const order = choiceOrder(item, round);
    const tile = Math.min(170, (width - spacing.lg * 3) / 2);
    // The story's picture above the question, so the child remembers who was in it.
    const cover = Math.round(Math.min(190, height * 0.22));
    return (
      <View style={styles.root}>
        {header}
        <View style={styles.ask}>
          <Image source={art.cover} style={[styles.askCover, { width: cover, height: cover }]} contentFit="cover" />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${item.question.prompt} Say it again`}
            onPress={() => sayNow(item.question.prompt)}
            style={styles.prompt}
          >
            <Text style={styles.promptText}>{item.question.prompt}</Text>
          </Pressable>
          {phase.kind === 'won' ? (
            <View style={styles.party}>
              <WinBurst buddy={buddy} />
              {toffee ? (
                <View style={styles.toffee} testID="story-toffee">
                  <ToffeeArt colour="gold" size={72} spinning />
                </View>
              ) : null}
            </View>
          ) : (
            <View style={styles.choices}>
              {order.map((c) => (
                <Squishy
                  key={c}
                  onPress={() => choose(c)}
                  accessibilityLabel={c}
                  testID={`choice-${c}`}
                  wobble={wobble[c] ?? 0}
                  sparkle={c === item.question.answer ? sparkle : 0}
                  glow={c === item.question.answer && misses >= GLOW_AFTER}
                  rounded={radius.xl}
                  faceStyle={{ width: tile, height: tile }}
                >
                  {art.choices[c] ? <Image source={art.choices[c]} style={{ width: tile * 0.86, height: tile * 0.86 }} contentFit="contain" /> : <Text style={styles.choiceText}>{c}</Text>}
                </Squishy>
              ))}
            </View>
          )}
          <View style={styles.cornerHolder}>
            <CornerBuddy buddy={buddy} size={88} onPress={() => sayNow(item.question.prompt)} />
          </View>
        </View>
      </View>
    );
  }

  if (phase.kind === 'end') {
    return (
      <View style={styles.root}>
        {header}
        <View style={styles.endCard}>
          <Image source={art.cover} style={styles.endCover} contentFit="cover" />
          <View style={styles.endRow}>
            <RoundIcon icon="replay" label="Play it again" size={96} onPress={replay} testID="story-again" />
            <RoundIcon icon="book" label="More stories" size={96} onPress={onBack} testID="story-more" />
          </View>
        </View>
      </View>
    );
  }

  const scene = phase.scene;
  const sceneText = lines[scene] ?? [];
  const current = sceneText[phase.line] ?? '';
  const seconds = song
    ? (sceneLengths(steps, song.seconds, lines.length)[scene] ?? 3)
    : sceneSeconds(sceneText, item.scenes[scene]?.holdSeconds);
  const lineNo = item.scenes[scene]?.lines[phase.line];
  const wordTimes = song && lineNo !== undefined ? song.lines[lineNo - 1]?.words : undefined;
  return (
    <View style={styles.root}>
      {header}
      <View style={styles.body}>
        <View style={[styles.frame, { width: pictureW + 12, height: pictureH + 12 }]}>
          <View style={[styles.picture, { width: pictureW, height: pictureH }]}>
            <ScenePicture source={art.scenes[scene]!} scene={scene} seconds={seconds} paused={paused} />
            <SceneEffects key={`fx-${scene}`} effect={paused ? null : sceneEffect(item.id, scene + 1)} />
            {buddyInScene(item.id, scene + 1) ? <BuddyPop key={`b-${round}-${scene}`} buddy={buddy} size={pictureW * 0.34} /> : null}
          </View>
        </View>
        <View style={styles.dots} accessibilityLabel={`Picture ${scene + 1} of ${lines.length}`}>
          {lines.map((_, i) => (
            <View key={i} style={[styles.dot, i === scene && styles.dotOn, i < scene && styles.dotDone]} />
          ))}
        </View>
        <View style={styles.captionBox}>
          {current ? (
            <Caption
              key={`${round}-${scene}-${phase.line}`}
              line={current}
              seconds={rhyme ? readingSeconds(current) : lineLength(current)}
              paused={paused}
              times={wordTimes}
              clock={song ? clock : undefined}
            />
          ) : null}
        </View>
        {rhyme && item.actions ? (
          <Text style={styles.together} numberOfLines={2}>
            {song ? 'Sing it together' : 'Do it together'}: {item.actions}
          </Text>
        ) : null}
      </View>
      <View style={[styles.controls, { paddingBottom: insets.bottom + spacing.md }]}>
        <RoundIcon icon="replay" label="Start again" size={72} onPress={replay} testID="story-restart" />
        <RoundIcon icon={paused ? 'play' : 'pause'} label={paused ? 'Play' : 'Pause'} size={96} onPress={() => setPaused((p) => !p)} testID="story-pause" />
        <View style={{ width: 72 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFF4E2' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, gap: spacing.md },
  title: { flex: 1, textAlign: 'center', fontFamily: fonts.extrabold, fontSize: 20, lineHeight: 26, color: colors.text },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, paddingHorizontal: spacing.lg },
  frame: { borderRadius: radius.xl + 6, backgroundColor: colors.white, padding: 6, ...shadows.card },
  picture: { borderRadius: radius.xl, overflow: 'hidden', backgroundColor: '#DDEBFF' },
  buddy: { position: 'absolute', left: 6, bottom: 0 },
  dots: { flexDirection: 'row', gap: 8, paddingTop: spacing.xs },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#E8D9C4' },
  dotOn: { backgroundColor: colors.primary, width: 22 },
  dotDone: { backgroundColor: '#F7C68C' },
  captionBox: { minHeight: 96, justifyContent: 'center', paddingHorizontal: spacing.sm },
  caption: { textAlign: 'center', fontFamily: fonts.extrabold, fontSize: 24, lineHeight: 32 },
  word: { color: '#B9AE9F' },
  wordLit: { color: colors.text },
  together: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 20, color: colors.textSecondary, textAlign: 'center' },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly', paddingTop: spacing.sm },
  ask: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg, paddingHorizontal: spacing.lg },
  askCover: { borderRadius: radius.xl, borderWidth: 5, borderColor: colors.white },
  prompt: { flexDirection: 'row', alignItems: 'center', minHeight: 88, backgroundColor: colors.white, borderRadius: radius.xl, paddingVertical: spacing.md, paddingHorizontal: spacing.xl, ...shadows.card },
  promptText: { flexShrink: 1, textAlign: 'center', fontFamily: fonts.extrabold, fontSize: 26, lineHeight: 34, color: colors.text },
  choices: { flexDirection: 'row', gap: spacing.lg },
  choiceText: { fontFamily: fonts.extrabold, fontSize: 22, color: colors.text, textAlign: 'center', padding: spacing.sm },
  party: { height: 260, width: '100%', alignItems: 'center', justifyContent: 'center' },
  toffee: { position: 'absolute', top: 0, right: '18%' },
  cornerHolder: { position: 'absolute', right: spacing.xl, bottom: spacing.xl, width: 88, height: 88 },
  endCard: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.xl },
  endCover: { width: 220, height: 220, borderRadius: radius.xl, borderWidth: 6, borderColor: colors.white },
  endRow: { flexDirection: 'row', gap: spacing.xxl },
});
