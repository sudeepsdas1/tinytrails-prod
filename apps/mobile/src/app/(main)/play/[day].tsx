import { getDay } from '@tinytrails/content';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { Text, Screen, Button } from '@/components/ui';
import { DayPlayer } from '@/features/player/DayPlayer';
import { useActiveChild } from '@/features/profiles/hooks';
import { useProgressStore } from '@/features/progress/store';
import { courseDay, isUnlocked } from '@/features/progress/unlock';
import { clock } from '@/lib/clock';
import { isEveryDayOpen } from '@/lib/env';

export default function PlayDay() {
  const router = useRouter();
  const { day: dayParam, force } = useLocalSearchParams<{ day: string; force?: string }>();
  const { active } = useActiveChild();
  const devDay = useProgressStore((s) => (active ? s.devCourseDay[active.id] : undefined));
  if (!active) return <Redirect href="/home" />;

  const day = getDay(active.level, Number(dayParam));
  const current = devDay ?? courseDay(active.start_date, clock.today());
  const open =
    day && (isEveryDayOpen || force === '1' || isUnlocked(day.unlock.opensOnDay, current));

  if (!day || !open) {
    return (
      <Screen footer={<Button label="Back to the trail" onPress={() => router.dismissTo('/home')} />}>
        <Text variant="title">This chapter is not open yet.</Text>
      </Screen>
    );
  }
  return <DayPlayer key={day.id} child={active} day={day} onExit={() => router.dismissTo('/home')} />;
}
