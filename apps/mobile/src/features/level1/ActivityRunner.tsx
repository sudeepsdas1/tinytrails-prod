import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { Level1Activity } from '@tinytrails/content';
import { Illustration } from '@tinytrails/art';
import { playSound } from '@/features/audio/sounds';
import { spacing } from '@/theme/tokens';
import { derivePlan } from './derive';
import { CountView, SpeakView, WatchView } from './OtherViews';
import { ParentView } from './ParentView';
import { RoundsView } from './RoundsView';
import { ToffeeJar } from './ToffeeJar';

/**
 * Runs one activity. Everything the child touches is a picture; the voice does the talking.
 * When the activity ends a toffee drops in the jar, then `onDone` is called.
 */
export function ActivityRunner({
  activity,
  buddy,
  toffees,
  say,
  onDone,
}: {
  activity: Level1Activity;
  buddy: string;
  /** Toffees in the jar before this activity. */
  toffees: number;
  say: (t: string) => void;
  onDone: (outcome?: 'done' | 'later') => void;
}) {
  const plan = useMemo(() => derivePlan(activity), [activity]);
  const [finished, setFinished] = useState<'done' | 'later' | null>(null);

  useEffect(() => {
    if (plan.mode === 'count' || plan.mode === 'speak' || plan.mode === 'watch') say(plan.say);
    // once per activity
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activity.id]);

  useEffect(() => {
    if (!finished) return;
    playSound('chime');
    const id = setTimeout(() => onDone(finished), 1600);
    return () => clearTimeout(id);
    // onDone is stable for the life of a finished activity
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  const done = () => setFinished('done');
  const header = (
    <View style={styles.top}>
      <ToffeeJar count={toffees + (finished ? 1 : 0)} />
    </View>
  );

  let body: React.ReactNode;
  if (finished) {
    body = <Illustration slug="toffee" size={200} />;
  } else if (plan.mode === 'rounds') {
    body = <RoundsView key={activity.id} rounds={plan.rounds} say={say} onAllDone={done} />;
  } else if (plan.mode === 'count') {
    body = (
      <CountView key={activity.id} word={plan.word} total={plan.total} say={say} onAllDone={done} />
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
        pauseMs={plan.pauseMs}
        say={say}
        onAllDone={done}
      />
    );
  } else if (plan.mode === 'parent') {
    return (
      <ParentView
        key={activity.id}
        activity={activity}
        buddy={buddy}
        say={say}
        onFinish={(o) => {
          setFinished(o);
        }}
      />
    );
  } else {
    body = (
      <WatchView
        key={activity.id}
        options={plan.options}
        line={plan.say}
        say={say}
        onAllDone={done}
      />
    );
  }
  return (
    <View style={styles.root}>
      {header}
      <View style={styles.body}>{body}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, gap: spacing.lg },
  top: { alignItems: 'flex-end' },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
