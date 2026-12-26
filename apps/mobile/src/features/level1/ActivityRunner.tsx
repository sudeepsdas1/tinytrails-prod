import type { Level1Activity } from '@tinytrails/content';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui';
import { instrumentSound, playSound } from '@/features/audio/sounds';
import { colors, radius, spacing } from '@/theme/tokens';
import { hush } from '@/features/voice/speak';
import { randomToffeeColour, type ToffeeColour } from '@/features/rewards/art';
import { centreWithin, type ViewHandle } from '@/features/rewards/measure';
import { FLIGHT, ToffeeFlight, type Point } from '@/features/rewards/ToffeeFlight';
import { ActivityHeader } from './ActivityHeader';
import { QuestionBar } from './Controls';
import { CornerBuddy, WinBurst } from './game/Buddy';
import { useGameFeel } from './game/feel';
import { FitBox } from './game/FitBox';
import { GameBoard } from './game/GameStage';
import { derivePlan, type Plan } from './derive';
import {
  ClapView,
  CupsView,
  DrawView,
  FeedView,
  JigsawView,
  MemoryView,
  PaintView,
  PositionView,
  SortView,
  TimerView,
} from './Games';
import { TOFFEE_LINE, rightLine, wrongLine } from './howto';
import { ToffeeJar } from './ToffeeJar';
import { CountView, SpeakView } from './OtherViews';
import { RoundsView, fullPrompt, pauseAfter } from './RoundsView';

/** Room kept clear at the bottom of the board for the buddy peeking over its corner. */
const BUDDY_ROOM = 40;

/**
 * The "How to play" card shown before each activity: the question and the numbered steps for the
 * grown-up. The whole card is the start button: a tap anywhere on it starts the game.
 */
function GuideCard({ plan, onPlay }: { plan: Plan; onPlay: () => void }) {
  return (
    <ScrollView contentContainerStyle={styles.guideWrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Play: ${plan.question}`}
        onPress={onPlay}
        style={({ pressed }) => [styles.guide, pressed && { opacity: 0.85 }]}
      >
        <Text variant="caption" color={colors.textSecondary}>
          How to play
        </Text>
        <Text variant="heading" center accessibilityRole="header">
          {plan.question}
        </Text>
        <View style={styles.steps}>
          {plan.guide.map((step, i) => (
            <View key={step} style={styles.step}>
              <View style={styles.stepNo}>
                <Text variant="body" color={colors.white}>
                  {String(i + 1)}
                </Text>
              </View>
              <Text variant="body" style={styles.stepText}>
                {step}
              </Text>
            </View>
          ))}
        </View>
        <View style={styles.tapHint}>
          <Text variant="bodyStrong" color={colors.white}>
            Tap to play
          </Text>
        </View>
      </Pressable>
    </ScrollView>
  );
}

/** How long the finished activity stays on screen: the toffee's flight, its landing and the jar's wobble. */
const SETTLE_MS = 250;
export const FINISH_MS = SETTLE_MS + FLIGHT.pop + FLIGHT.hold + FLIGHT.fly + 700;

/**
 * Runs one activity: the header (day sign, the day's games as stepping stones, today's toffee jar), first the "How to play" card, then the
 * question on top (read aloud once, with the "how to play" line and the sound switch; tapping the
 * question or the buddy says it again)
 * and the game below. When the game ends, `onEarn` is called at once (so the toffee is saved even if
 * the child leaves straight away; it returns false for a replay, which earns nothing). A new toffee
 * pops out of the game, spins, flies into the jar and drops in, while the buddy dances in a burst
 * of confetti and stars; then `onClose` is called (with true after a new win). The game sits on a
 * framed board with the buddy in its corner, cheering right answers and puzzling over wrong ones.
 */
export function ActivityRunner({
  activity,
  buddy,
  day,
  orders,
  done: doneOrders,
  say,
  sayNow,
  toffees,
  onEarn,
  onPractice,
  onClose,
}: {
  activity: Level1Activity;
  /** The child's buddy, who watches from the corner of the board. */
  buddy: string;
  /** The journey day, for the day sign. */
  day: number;
  /** Every game of the day, in order, and the ones already finished (the stepping stones). */
  orders: number[];
  done: number[];
  say: (t: string) => void;
  sayNow: (t: string) => void;
  /** Toffees in today's jar, including one just earned. */
  toffees: number;
  onEarn: () => boolean;
  /** Called once when the game is finished, with the wrong taps it took (for Learning progress). */
  onPractice?: (misses: number) => void;
  /** Called when the game has finished celebrating; `won` is true for a new win (not a replay). */
  onClose: (won: boolean) => void;
}) {
  const plan = useMemo(() => derivePlan(activity), [activity]);
  const opening = fullPrompt(plan.intro ? `${plan.intro} ${plan.question}` : plan.question, plan.howTo);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [question, setQuestion] = useState(plan.question);
  // The earned toffee's flight: it counts in the jar only once it lands.
  const [earned, setEarned] = useState(false);
  const [landed, setLanded] = useState(false);
  const [flight, setFlight] = useState<{ from: Point; to: Point; colour: ToffeeColour } | null>(null);
  // A replay keeps its star; a new game earns it when its toffee lands in the jar.
  const [already] = useState(() => doneOrders.includes(activity.order));
  useEffect(() => useGameFeel.getState().reset(), []);
  // A new game starts quiet, and leaving it (the next game, back to the day) cuts its voice at once:
  // the day screen stays open underneath, so its lines would otherwise carry on into the next game.
  useEffect(() => {
    hush();
    return hush;
  }, []);
  const rootRef = useRef<ViewHandle>(null);
  const bodyRef = useRef<ViewHandle>(null);
  const jarRef = useRef<ViewHandle>(null);

  useEffect(() => {
    if (!finished) return;
    playSound('tada');
    // The toffee pops up once the game has cleared away (doing both at once stuttered on slow phones).
    const settle = earned
      ? setTimeout(() => {
          void Promise.all([centreWithin(bodyRef.current, rootRef.current), centreWithin(jarRef.current, rootRef.current)]).then(
            ([from, to]) => {
              if (from && to) setFlight({ from, to, colour: randomToffeeColour() });
              else setLanded(true);
            },
          );
        }, SETTLE_MS)
      : undefined;
    if (earned) say(TOFFEE_LINE);
    const id = setTimeout(() => onClose(earned), earned ? FINISH_MS : 1500);
    return () => {
      clearTimeout(id);
      clearTimeout(settle);
    };
    // onClose is stable for the life of a finished activity
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  const play = () => {
    setStarted(true);
    sayNow(opening);
  };
  // Tapping the question or the buddy says it again.
  const repeat = () => {
    if (!finished) sayNow(fullPrompt(question, plan.howTo));
  };
  const done = () => {
    if (finished) return;
    onPractice?.(useGameFeel.getState().misses);
    setEarned(onEarn());
    setFinished(true);
  };

  let body: React.ReactNode;
  if (finished) body = <WinBurst buddy={buddy} />;
  else if (!started) body = null;
  else
    switch (plan.mode) {
      case 'rounds':
        body = (
          <RoundsView
            rounds={plan.rounds}
            howTo={plan.howTo}
            firstSaid={plan.question}
            say={say}
            onPrompt={setQuestion}
            rightLine={(n) => rightLine(activity, n)}
            wrongLine={(r) => wrongLine(activity, r)}
            onAllDone={done}
          />
        );
        break;
      case 'count':
        body = (
          <CountView
            word={plan.word}
            total={plan.total}
            ask={plan.ask}
            reminder={opening}
            say={say}
            onPrompt={setQuestion}
            onAllDone={done}
          />
        );
        break;
      case 'speak':
        body = (
          <SpeakView
            option={plan.glyph ? { id: 'g', glyph: plan.glyph } : { id: 'w', word: plan.word ?? activity.title }}
            waitMs={pauseAfter(opening)}
            pauseMs={plan.pauseMs}
            say={say}
            onAllDone={done}
          />
        );
        break;
      case 'sort':
        body = <SortView items={plan.items} bins={plan.bins} say={say} onDone={done} />;
        break;
      case 'paint':
        body = (
          <PaintView
            picture={plan.picture}
            pots={plan.pots}
            answer={plan.answer}
            yes={plan.yes}
            no={plan.no}
            say={say}
            onDone={done}
          />
        );
        break;
      case 'feed':
        body = (
          <FeedView
            animal={plan.animal}
            food={plan.food}
            total={plan.total}
            target={plan.target}
            full={plan.full}
            say={say}
            onDone={done}
          />
        );
        break;
      case 'position':
        body = (
          <PositionView
            mover={plan.mover}
            place={plan.place}
            rounds={plan.rounds}
            say={say}
            onPrompt={setQuestion}
            onDone={done}
          />
        );
        break;
      case 'cups':
        body = <CupsView cupsPerRound={plan.cupsPerRound} say={say} onDone={done} />;
        break;
      case 'memory':
        body = <MemoryView items={plan.items} say={say} onDone={done} />;
        break;
      case 'jigsaw':
        body = <JigsawView picture={plan.picture} pieces={plan.pieces} say={say} onDone={done} />;
        break;
      case 'timer':
        body = <TimerView steps={plan.steps} startAfter={pauseAfter(opening)} say={say} onDone={done} />;
        break;
      case 'clap':
        body = <ClapView taps={plan.taps} sound={instrumentSound(plan.sound) ?? 'clap'} say={say} onDone={done} />;
        break;
      case 'draw':
        body = <DrawView glyph={plan.glyph} say={say} onDone={done} />;
        break;
    }

  // Question rounds, counting and speaking shrink themselves to fit; every other game is fitted
  // here, so a big one (three partners and three baskets) never spills off the board.
  const selfFit = plan.mode === 'rounds' || plan.mode === 'count' || plan.mode === 'speak';

  return (
    <View ref={rootRef} collapsable={false} style={styles.root}>
      <ActivityHeader
        day={day}
        orders={orders}
        done={doneOrders}
        current={activity.order}
        currentDone={already || landed || (finished && !earned)}
        jar={<ToffeeJar ref={jarRef} count={earned && !landed ? toffees - 1 : toffees} size={54} />}
      />
      {!started && !finished ? (
        <GuideCard plan={plan} onPlay={play} />
      ) : (
        <>
          <QuestionBar question={question} howTo={plan.howTo} onRepeat={repeat} />
          <GameBoard corner={finished ? null : <CornerBuddy buddy={buddy} onPress={repeat} />}>
            <View ref={bodyRef} collapsable={false} style={[styles.body, !finished && styles.buddyRoom]}>
              {selfFit || finished ? body : <FitBox>{body}</FitBox>}
            </View>
          </GameBoard>
        </>
      )}
      {flight ? (
        <ToffeeFlight
          from={flight.from}
          to={flight.to}
          colour={flight.colour}
          size={120}
          endSize={30}
          onLanded={() => setLanded(true)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, gap: spacing.sm },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  /** Keeps the last row of a game clear of the buddy peeking over the board's corner. */
  buddyRoom: { paddingBottom: BUDDY_ROOM },
  guideWrap: { alignItems: 'center' },
  guide: {
    width: '88%',
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 3,
    borderColor: colors.border,
  },
  steps: { alignSelf: 'stretch', gap: spacing.md },
  step: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  stepNo: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { flex: 1 },
  tapHint: {
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
  },
});
