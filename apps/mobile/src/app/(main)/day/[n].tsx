import { Illustration } from '@tinytrails/art';
import { getLevel1Day } from '@tinytrails/content';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Screen, Text } from '@/components/ui';
import { SafeArea } from '@/components/SafeArea';
import { track } from '@/features/analytics/analytics';
import { playSound } from '@/features/audio/sounds';
import { prefetchMonth, stopPrefetch } from '@/features/audio/voice';
import { ActivityRunner } from '@/features/level1/ActivityRunner';
import { DayView } from '@/features/level1/DayView';
import { ALL_DONE, playable } from '@/features/level1/howto';
import { selectDays, totalToffees, useLevel1Progress } from '@/features/level1/progress';
import { ToffeeJar } from '@/features/level1/ToffeeJar';
import { TopBar } from '@/features/nav/TopBar';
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
  const { say, sayNow } = useVoice();
  const dayNo = Number(n);
  const day = getLevel1Day(dayNo);
  const days = useLevel1Progress(selectDays(active?.id));
  const [running, setRunning] = useState<number | null>(null);
  const [celebrate, setCelebrate] = useState<{ streak: number } | null>(null);
  const saved = useRef(false);

  useEffect(() => {
    // Fetch the month's voice only while the child is on the day screen, never during a game:
    // each download opens a native audio player, and doing that while a game plays made it
    // stutter on slower phones. Already-fetched clips are skipped, so it resumes where it stopped.
    if (!day || running !== null) return;
    const id = setTimeout(() => void prefetchMonth(day.month), 4000);
    return () => {
      clearTimeout(id);
      stopPrefetch();
    };
  }, [day, running]);

  if (!active || !day) return <Redirect href="/home" />;
  const activities = playable(day);
  const rec = days[dayNo];
  const done = rec?.done ?? [];
  const toffees = rec?.toffees ?? 0;
  const allToffees = totalToffees(days);

  /** Saves the finished day straight away, before any animation, so leaving early loses nothing. */
  const saveDay = (): number => {
    const store = useProgressStore.getState();
    if (!saved.current) {
      saved.current = true;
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
      track({ name: 'chapter_completed', params: { level: 1, day: dayNo } });
      void syncProgress(active.id);
    }
    const all = Object.values(useProgressStore.getState().byChild[active.id]?.days ?? {});
    return computeStreak(
      all.map((d) => d.completedOn),
      clock.today(),
    ).current;
  };

  const earn = (order: number) => {
    const before = useLevel1Progress.getState().byChild[active.id]?.[dayNo]?.done ?? [];
    const wasFinished = activities.every((a) => before.includes(a.order));
    const next = useLevel1Progress.getState().finish(active.id, dayNo, order);
    if (!wasFinished && activities.every((a) => next.done.includes(a.order))) saveDay();
  };

  const close = () => {
    setRunning(null);
    const now = useLevel1Progress.getState().byChild[active.id]?.[dayNo];
    const finishedNow = activities.every((a) => now?.done.includes(a.order));
    if (finishedNow && saved.current) {
      setCelebrate({ streak: saveDay() });
      useTrailWalk.getState().start(dayNo);
      playSound('chime');
      say(ALL_DONE);
    }
  };

  if (celebrate) {
    return (
      <Screen footer={<Button label="Back to the trail" onPress={() => router.replace('/home')} />}>
        <TopBar />
        <View style={styles.center}>
          <Illustration slug="toffee_golden" size={200} />
          <View style={styles.row} accessibilityLabel={`${toffees} toffees today, ${allToffees} in all`}>
            <ToffeeJar count={toffees} size={88} />
            <Text variant="heading">{`+${toffees}`}</Text>
          </View>
          <Text variant="body" color={colors.textSecondary} center>
            {day.dayComplete.replace(/\*\*/g, '')}
          </Text>
        </View>
      </Screen>
    );
  }

  const activity = running ? activities.find((a) => a.order === running) : undefined;
  if (activity) {
    return (
      <Screen
        footer={<Button label="Back to the day" variant="ghost" onPress={() => setRunning(null)} />}
        scroll={false}
      >
        <SafeArea
          key={activity.id}
          name={`activity ${activity.id}`}
          fallback={
            <View style={styles.center}>
              <Illustration slug={`buddy_${active.buddy}`} size={160} />
              <Text variant="body" center>
                This game needs a fix. Let&apos;s pick another one.
              </Text>
            </View>
          }
        >
          <ActivityRunner
            activity={activity}
            toffees={toffees}
            say={say}
            sayNow={sayNow}
            onEarn={() => earn(activity.order)}
            onClose={close}
          />
        </SafeArea>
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
        activities={activities}
        buddy={active.buddy}
        done={done}
        toffees={toffees}
        onPick={setRunning}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: spacing.lg, paddingTop: spacing.xl },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
});
