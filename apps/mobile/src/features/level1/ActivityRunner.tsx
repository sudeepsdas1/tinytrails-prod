import { Illustration } from '@tinytrails/art';
import type { Level1Activity } from '@tinytrails/content';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui';
import { instrumentSound, playSound } from '@/features/audio/sounds';
import { colors, radius, spacing, touch } from '@/theme/tokens';
import { MuteButton, QuestionBar } from './Controls';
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
import { CountView, SpeakView } from './OtherViews';
import { RoundsView, fullPrompt, pauseAfter } from './RoundsView';
import { ToffeeJar } from './ToffeeJar';

/**
 * The "How to play" card shown before each activity: the question, the numbered steps and a big
 * Play button. Grown-ups can read the steps; the child just taps Play.
 */
function GuideCard({ plan, onPlay }: { plan: Plan; onPlay: () => void }) {
  return (
    <ScrollView contentContainerStyle={styles.guide}>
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
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Play"
        onPress={onPlay}
        style={({ pressed }) => [styles.play, pressed && { opacity: 0.85 }]}
      >
        <Illustration slug="play" size={72} />
      </Pressable>
    </ScrollView>
  );
}

/**
 * Runs one activity: first the "How to play" card, then the question on top (read aloud once,
 * with the "how to play" line and an ear button to hear it again), the game below, and the toffee
 * jar. When the game ends, `onEarn` is called at once (so the toffee is saved even if the child
 * leaves straight away), then `onClose` after the toffee has dropped.
 */
export function ActivityRunner({
  activity,
  toffees,
  say,
  sayNow,
  onEarn,
  onClose,
}: {
  activity: Level1Activity;
  /** Toffees in the jar right now (from the saved progress). */
  toffees: number;
  say: (t: string) => void;
  sayNow: (t: string) => void;
  onEarn: () => void;
  onClose: () => void;
}) {
  const plan = useMemo(() => derivePlan(activity), [activity]);
  const opening = fullPrompt(plan.question, plan.howTo);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [question, setQuestion] = useState(plan.question);

  useEffect(() => {
    if (!finished) return;
    playSound('chime');
    say(TOFFEE_LINE);
    const id = setTimeout(onClose, 1800);
    return () => clearTimeout(id);
    // onClose is stable for the life of a finished activity
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  const play = () => {
    setStarted(true);
    sayNow(opening);
  };
  const done = () => {
    if (finished) return;
    onEarn();
    setFinished(true);
  };

  let body: React.ReactNode;
  if (finished) body = <Illustration slug="toffee" size={200} />;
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

  return (
    <View style={styles.root}>
      <View style={styles.top}>
        <MuteButton size={56} />
        <ToffeeJar count={toffees} size={56} />
      </View>
      {!started && !finished ? (
        <GuideCard plan={plan} onPlay={play} />
      ) : (
        <>
          {finished ? null : (
            <QuestionBar
              question={question}
              howTo={plan.howTo}
              onRepeat={() => sayNow(fullPrompt(question, plan.howTo))}
            />
          )}
          <View style={styles.body}>{body}</View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, gap: spacing.md },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  guide: {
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
  play: {
    width: touch.child * 1.4,
    height: touch.child * 1.4,
    borderRadius: touch.child * 0.7,
    backgroundColor: colors.primaryLight,
    borderWidth: 4,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
