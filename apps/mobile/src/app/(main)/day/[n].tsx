import { Illustration } from '@tinytrails/art';
import { getLevel1Day } from '@tinytrails/content';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Screen, Text } from '@/components/ui';
import { SafeArea } from '@/components/SafeArea';
import { track } from '@/features/analytics/analytics';
import { warmSounds } from '@/features/audio/sounds';
import { prefetchMonth, stopPrefetch } from '@/features/audio/voice';
import { ActivityRunner } from '@/features/level1/ActivityRunner';
import { DayView, nextOrder } from '@/features/level1/DayView';
import { giftForDay } from '@/features/gifts/gifts';
import { useGiftStore } from '@/features/gifts/store';
import { Unboxing } from '@/features/gifts/Unboxing';
import { GoldenFinish } from '@/features/level1/GoldenFinish';
import { STAGE_MID } from '@/features/level1/game/art';
import { StageBackdrop } from '@/features/level1/game/GameStage';
import { Squishy } from '@/features/level1/game/Squishy';
import { ALL_DONE, playable } from '@/features/level1/howto';
import { LearningSummaryCard } from '@/features/learning/LearningProgressView';
import { usePracticeStore } from '@/features/learning/practice';
import { selectDays, useLevel1Progress } from '@/features/level1/progress';
import { TopBar } from '@/features/nav/TopBar';
import { useActiveChild } from '@/features/profiles/hooks';
import { dayKey, selectChildProgress, useProgressStore } from '@/features/progress/store';
import { computeStreak } from '@/features/progress/streak';
import { syncProgress } from '@/features/progress/sync';
import { useTrailWalk } from '@/features/trail/walk';
import { Play3D } from '@/features/ui3d/Play3D';
import { useVoice } from '@/features/voice/useVoice';
import { clock } from '@/lib/clock';
import { spacing } from '@/theme/tokens';

const REWARD_SOUNDS = ['pop', 'plink', 'golden', 'chime', 'boop', 'tada'] as const;
const GIFT_SOUNDS = ['boop', 'rustle', 'tada'] as const; // plink and golden are in REWARD_SOUNDS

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
  /** After the golden toffee: the day's gift (every 10th day) is unwrapped, then the summary stays. */
  const [stage, setStage] = useState<'golden' | 'gift' | 'after'>('golden');
  const saved = useRef(false);
  const childDays = useProgressStore(selectChildProgress(active?.id)).days;
  const isDayDone = useMemo(() => {
    const keys = new Set(Object.keys(childDays));
    return (d: number) => keys.has(dayKey(1, d));
  }, [childDays]);

  useEffect(() => {
    // Get the reward sounds ready while the day screen is quiet, not mid-animation.
    const id = setTimeout(() => {
      warmSounds(REWARD_SOUNDS);
      if (giftForDay(dayNo)) warmSounds(GIFT_SOUNDS);
    }, 1200);
    return () => clearTimeout(id);
  }, [dayNo]);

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

  /** Saves a finished activity. True when it earned a new toffee (false for a replay). */
  const earn = (order: number): boolean => {
    const before = useLevel1Progress.getState().byChild[active.id]?.[dayNo]?.done ?? [];
    const wasFinished = activities.every((a) => before.includes(a.order));
    const next = useLevel1Progress.getState().finish(active.id, dayNo, order);
    if (!wasFinished && activities.every((a) => next.done.includes(a.order))) saveDay();
    return !before.includes(order);
  };

  /** After a game: on to the next one not played yet (after a new win), or back to the day. */
  const close = (won: boolean) => {
    const now = useLevel1Progress.getState().byChild[active.id]?.[dayNo];
    const finishedNow = activities.every((a) => now?.done.includes(a.order));
    if (finishedNow && saved.current) {
      setRunning(null);
      setCelebrate({ streak: saveDay() });
      useTrailWalk.getState().start(dayNo);
      say(ALL_DONE);
      return;
    }
    const left = activities.filter((a) => !now?.done.includes(a.order));
    const next = left.find((a) => running !== null && a.order > running) ?? left[0];
    setRunning(won && next ? next.order : null);
  };

  const gift = giftForDay(dayNo);
  if (celebrate && stage === 'gift' && gift) {
    return (
      <Screen scroll={false}>
        <View style={styles.gift}>
          <Unboxing
            gift={gift}
            say={say}
            doneLabel="Done"
            onOpened={() => useGiftStore.getState().open(active.id, gift.day)}
            onDone={() => setStage('after')}
          />
        </View>
      </Screen>
    );
  }

  if (celebrate) {
    const giftDue = !!gift && !useGiftStore.getState().opened[active.id]?.includes(gift.day);
    return (
      <Screen footer={<Button label="Back to the trail" onPress={() => router.replace('/home')} />}>
        <TopBar />
        <GoldenFinish
          toffees={toffees}
          summary={day.dayComplete.replace(/\*\*/g, '')}
          played={stage === 'after'}
          onFinished={giftDue ? () => setStage('gift') : undefined}
        />
        <LearningSummaryCard childId={active.id} isDone={isDayDone} onOpen={() => router.push('/grownups/progress')} />
      </Screen>
    );
  }

  const activity = running ? activities.find((a) => a.order === running) : undefined;
  if (activity) {
    return (
      <Screen
        backdrop={<StageBackdrop />}
        background={STAGE_MID}
        footer={
          <View style={styles.backRow}>
            <Squishy accessibilityLabel="Back to the day" onPress={() => setRunning(null)} rounded={36} face="#FFF6E5" lip="#E8C79A" faceStyle={styles.back}>
              <Illustration slug="back" size={40} />
            </Squishy>
          </View>
        }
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
            buddy={active.buddy}
            day={day.journeyDay}
            orders={activities.map((a) => a.order)}
            done={done}
            say={say}
            sayNow={sayNow}
            toffees={toffees}
            onEarn={() => earn(activity.order)}
            onPractice={(misses) => usePracticeStore.getState().record(active.id, activity.replayOf?.activityId ?? activity.id, misses)}
            onClose={close}
          />
        </SafeArea>
      </Screen>
    );
  }

  // The day's games on the forest stage, with the big 3D Start button (the next game not done yet).
  const startAt = nextOrder(activities, done);
  const allDone = activities.every((a) => done.includes(a.order));
  return (
    <Screen
      backdrop={<StageBackdrop />}
      background={STAGE_MID}
      footer={
        <View style={styles.startRow}>
          <Play3D
            width={112}
            testID="day-start"
            accessibilityLabel={allDone ? 'Play again' : done.length > 0 ? 'Keep going' : 'Start'}
            onPress={() => {
              if (startAt !== undefined) setRunning(startAt);
            }}
          >
            <View style={styles.startTag}>
              <Text variant="bodyStrong">{allDone ? 'Play again' : done.length > 0 ? 'Keep going' : 'Start'}</Text>
            </View>
          </Play3D>
        </View>
      }
    >
      <DayView
        day={day}
        activities={activities}
        buddy={active.buddy}
        done={done}
        toffees={toffees}
        onPick={setRunning}
        onBack={() => router.replace('/home')}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: spacing.lg, paddingTop: spacing.xl },
  gift: { flex: 1, justifyContent: 'center' },
  backRow: { flexDirection: 'row', paddingLeft: spacing.xs },
  back: { width: 72, height: 72 },
  startRow: { alignItems: 'center' },
  startTag: { marginTop: -4, paddingHorizontal: spacing.lg, paddingVertical: 2, borderRadius: 14, backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: '#2B2D42' },
});
