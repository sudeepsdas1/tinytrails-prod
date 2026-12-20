import { Illustration } from '@tinytrails/art';
import { getLevel1Day } from '@tinytrails/content';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Screen, Text } from '@/components/ui';
import { track } from '@/features/analytics/analytics';
import { playSound } from '@/features/audio/sounds';
import { prefetchMonth } from '@/features/audio/voice';
import { ActivityRunner } from '@/features/level1/ActivityRunner';
import { DayView } from '@/features/level1/DayView';
import { selectDays, useLevel1Progress } from '@/features/level1/progress';
import { useActiveChild } from '@/features/profiles/hooks';
import { useProgressStore } from '@/features/progress/store';
import { computeStreak } from '@/features/progress/streak';
import { syncProgress } from '@/features/progress/sync';
import { useTrailWalk } from '@/features/trail/walk';
import { useVoice } from '@/features/voice/useVoice';
import { clock } from '@/lib/clock';
import { colors, spacing } from '@/theme/tokens';

export default function DayRoute() {
  const router = useRouter();
  const { n } = useLocalSearchParams<{ n: string }>();
  const { active } = useActiveChild();
  const { say } = useVoice();
  const dayNo = Number(n);
  const day = getLevel1Day(dayNo);
  const days = useLevel1Progress(selectDays(active?.id));
  const [running, setRunning] = useState<number | null>(null);
  const [celebrate, setCelebrate] = useState<{ stars: number; streak: number } | null>(null);
  const finishing = useRef(false);

  useEffect(() => {
    if (day) void prefetchMonth(day.month);
  }, [day]);

  if (!active || !day) return <Redirect href="/home" />;
  const rec = days[dayNo];
  const done = rec?.done ?? [];
  const toffees = rec?.toffees ?? 0;

  const completeDay = () => {
    if (finishing.current) return;
    finishing.current = true;
    const store = useProgressStore.getState();
    store.saveDay(active.id, {
      level: 1,
      day: dayNo,
      completedOn: clock.today(),
      completedAt: clock.nowIso(),
      stars: 3,
      summary: day.dayComplete.replace(/\*\*/g, ''),
      synced: false,
    });
    useLevel1Progress.getState().markGolden(active.id, dayNo);
    const all = Object.values(useProgressStore.getState().byChild[active.id]?.days ?? {});
    const streak = computeStreak(
      all.map((d) => d.completedOn),
      clock.today(),
    ).current;
    setCelebrate({ stars: 3, streak });
    useTrailWalk.getState().start(dayNo);
    playSound('chime');
    say('Hooray! You finished today!');
    track({ name: 'chapter_completed', params: { level: 1, day: dayNo } });
    void syncProgress(active.id);
  };

  const finishActivity = (order: number) => {
    const next = useLevel1Progress.getState().finish(active.id, dayNo, order);
    setRunning(null);
    if (next.done.length >= day.activities.length) completeDay();
  };

  const firstNotDone = day.activities.find((a) => !done.includes(a.order)) ?? day.activities[0];

  if (celebrate) {
    return (
      <Screen footer={<Button label="Back to the trail" onPress={() => router.replace('/home')} />}>
        <View style={styles.center}>
          <Illustration slug="toffee_golden" size={220} />
          <View style={styles.stars}>
            {[0, 1, 2].map((i) => (
              <Illustration key={i} slug="star" size={64} />
            ))}
          </View>
          <View style={styles.streak} accessibilityLabel={`${celebrate.streak} day streak`}>
            <Illustration slug="flame" size={44} />
            <Text variant="heading">{celebrate.streak}</Text>
          </View>
          <Text variant="body" color={colors.textSecondary} center>
            {day.dayComplete.replace(/\*\*/g, '')}
          </Text>
        </View>
      </Screen>
    );
  }

  const activity = running ? day.activities.find((a) => a.order === running) : undefined;
  if (activity) {
    return (
      <Screen
        footer={<Button label="Stop for now" variant="ghost" onPress={() => setRunning(null)} />}
        scroll={false}
      >
        <ActivityRunner
          key={activity.id}
          activity={activity}
          buddy={active.buddy}
          toffees={toffees}
          say={say}
          onDone={() => finishActivity(activity.order)}
        />
      </Screen>
    );
  }

  return (
    <Screen
      footer={
        <Button label="Back to the trail" variant="ghost" onPress={() => router.replace('/home')} />
      }
    >
      <DayView
        day={day}
        buddy={active.buddy}
        done={done}
        toffees={toffees}
        onStart={() => firstNotDone && setRunning(firstNotDone.order)}
        onPick={setRunning}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: spacing.lg, paddingTop: spacing.xl },
  stars: { flexDirection: 'row', gap: spacing.sm },
  streak: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
