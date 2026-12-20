import { Illustration } from '@tinytrails/art';
import type { Level1Activity } from '@tinytrails/content';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { playSound } from '@/features/audio/sounds';
import { spacing } from '@/theme/tokens';
import { MuteButton, QuestionBar } from './Controls';
import { derivePlan } from './derive';
import { TOFFEE_LINE, howToFor, rightLine, wrongLine } from './howto';
import { CountView, SpeakView, WatchView } from './OtherViews';
import { RoundsView, fullPrompt } from './RoundsView';
import { ToffeeJar } from './ToffeeJar';

/**
 * Runs one activity: the question on top (read aloud, with a "how to play" line and an ear button
 * to hear it again), the pictures to tap below, and the toffee jar. When the activity ends,
 * `onEarn` is called at once (so the toffee is saved even if the child leaves straight away),
 * then `onClose` after the toffee has dropped.
 */
export function ActivityRunner({
  activity,
  toffees,
  say,
  onEarn,
  onClose,
}: {
  activity: Level1Activity;
  /** Toffees in the jar right now (from the saved progress). */
  toffees: number;
  say: (t: string) => void;
  onEarn: () => void;
  onClose: () => void;
}) {
  const plan = useMemo(() => derivePlan(activity), [activity]);
  const howTo = howToFor(activity, plan);
  const [finished, setFinished] = useState(false);
  const [question, setQuestion] = useState(
    plan.mode === 'rounds' ? (plan.rounds[0]?.say ?? activity.voice) : activity.voice,
  );

  useEffect(() => {
    if (!finished) return;
    playSound('chime');
    say(TOFFEE_LINE);
    const id = setTimeout(onClose, 1800);
    return () => clearTimeout(id);
    // onClose is stable for the life of a finished activity
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  const done = () => {
    if (finished) return;
    onEarn();
    setFinished(true);
  };

  let body: React.ReactNode;
  if (finished) {
    body = <Illustration slug="toffee" size={200} />;
  } else if (plan.mode === 'rounds') {
    body = (
      <RoundsView
        key={activity.id}
        rounds={plan.rounds}
        howTo={howTo}
        say={say}
        onPrompt={setQuestion}
        rightLine={(n) => rightLine(activity, n)}
        wrongLine={(r) => wrongLine(activity, r)}
        onAllDone={done}
      />
    );
  } else if (plan.mode === 'count') {
    body = (
      <CountView
        key={activity.id}
        word={plan.word}
        total={plan.total}
        question={question}
        howTo={howTo}
        say={say}
        onAllDone={done}
      />
    );
  } else if (plan.mode === 'speak') {
    body = (
      <SpeakView
        key={activity.id}
        option={
          plan.glyph
            ? { id: 'g', glyph: plan.glyph }
            : { id: 'w', word: plan.word ?? activity.title }
        }
        question={question}
        howTo={howTo}
        pauseMs={plan.pauseMs}
        say={say}
        onAllDone={done}
      />
    );
  } else {
    body = (
      <WatchView
        key={activity.id}
        options={plan.mode === 'watch' ? plan.options : []}
        question={question}
        howTo={howTo}
        say={say}
        onAllDone={done}
      />
    );
  }
  return (
    <View style={styles.root}>
      <View style={styles.top}>
        <MuteButton />
        <ToffeeJar count={toffees} />
      </View>
      {finished ? null : (
        <QuestionBar
          question={question}
          howTo={howTo}
          onRepeat={() => say(fullPrompt(question, howTo))}
        />
      )}
      <View style={styles.body}>{body}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, gap: spacing.md },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
