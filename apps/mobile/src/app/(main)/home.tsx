import { Illustration } from '@tinytrails/art';
import { level1Months, level1Outline } from '@tinytrails/content';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Banner, Text } from '@/components/ui';
import { useActiveChild } from '@/features/profiles/hooks';
import { dayKey, selectChildProgress, useProgressStore } from '@/features/progress/store';
import { computeStreak } from '@/features/progress/streak';
import { syncProgress } from '@/features/progress/sync';
import { courseDay, nextDayToPlay } from '@/features/progress/unlock';
import { BottomBar } from '@/features/nav/BottomBar';
import { GrownUpsButton } from '@/features/nav/GrownUpsButton';
import { ForestTrail } from '@/features/trail/ForestTrail';
import { clock } from '@/lib/clock';
import { WEEKLY_UNLOCK } from '@/lib/env';
import { colors, spacing, touch } from '@/theme/tokens';

const THEMES = Object.fromEntries(level1Months.map((m) => [m.month, m.theme]));
/** With the weekly rule on, days 1 to 7 open on course day 1, 8 to 14 on day 8, and so on. */
const opensOnDay = (day: number) => Math.floor((day - 1) / 7) * 7 + 1;

export default function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { active } = useActiveChild();
  const progress = useProgressStore(selectChildProgress(active?.id));
  const devDay = useProgressStore((s) => (active ? s.devCourseDay[active.id] : undefined));
  const [notice, setNotice] = useState<string | null>(null);

  const childId = active?.id;
  useEffect(() => {
    if (childId) void syncProgress(childId);
  }, [childId]);

  const today = clock.today();
  const current = active ? (devDay ?? courseDay(active.start_date, today)) : 1;
  // Level 1 is the only content for now (Level 2 is hidden), so days are always stored under level 1.
  const done = useMemo(() => {
    const set = new Set(Object.keys(progress.days));
    return (d: number) => set.has(dayKey(1, d));
  }, [progress.days]);
  const isOpen = (d: number) => !WEEKLY_UNLOCK || opensOnDay(d) <= current;
  const total = level1Outline.length;
  const openUpTo = WEEKLY_UNLOCK ? Math.min(total, Math.ceil(current / 7) * 7) : total;
  const next = nextDayToPlay(openUpTo, done, total);
  const doneDays = Object.values(progress.days).filter((d) => d.level === 1);
  const stars = doneDays.reduce((sum, d) => sum + d.stars, 0);
  const localStreak = computeStreak(
    Object.values(progress.days).map((d) => d.completedOn),
    today,
  ).current;
  const serverStreak = useProgressStore((s) => (active ? s.serverStreak[active.id] : undefined));
  const streak = serverStreak?.today === today ? serverStreak.current : localStreak;

  if (!active) return null;

  const header = (
    <View style={styles.header}>
      <View style={styles.stat} accessibilityLabel={`${streak} day streak`}>
        <Illustration slug="flame" size={36} />
        <Text variant="heading">{streak}</Text>
      </View>
      <View style={styles.hello}>
        <Text variant="heading" center accessibilityRole="header" numberOfLines={1}>
          Hi, {active.first_name}!
        </Text>
      </View>
      <View style={styles.stat} accessibilityLabel={`${stars} stars`}>
        <Illustration slug="star" size={36} />
        <Text variant="heading">{stars}</Text>
      </View>
    </View>
  );

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <GrownUpsButton />
      {notice ? (
        <View style={styles.notice}>
          <Banner tone="info" message={notice} />
        </View>
      ) : null}
      <ForestTrail
        key={active.id}
        outline={level1Outline}
        themes={THEMES}
        buddy={active.buddy}
        nextDay={next}
        isDone={done}
        isOpen={isOpen}
        header={header}
        onOpen={(d) => {
          setNotice(null);
          router.push(`/day/${d}`);
        }}
        onLocked={(d) => setNotice(`Day ${d} opens soon. Come back then!`)}
      />
      <BottomBar />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: touch.parent + spacing.md,
    paddingBottom: spacing.sm,
  },
  stat: { alignItems: 'center', minWidth: 64, gap: spacing.xs },
  hello: { flex: 1, alignItems: 'center' },
  notice: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm },
});
