import { Illustration } from '@tinytrails/art';
import { getLevel } from '@tinytrails/content';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Banner, Button, Text } from '@/components/ui';
import { useActiveChild } from '@/features/profiles/hooks';
import { dayKey, selectChildProgress, useProgressStore } from '@/features/progress/store';
import { computeStreak } from '@/features/progress/streak';
import { syncProgress } from '@/features/progress/sync';
import { courseDay, nextDayToPlay } from '@/features/progress/unlock';
import { TrailMap } from '@/features/trail/TrailMap';
import { clock } from '@/lib/clock';
import { isEveryDayOpen } from '@/lib/env';
import { shortDate } from '@/features/progress/dates';
import { colors, radius, spacing, touch } from '@/theme/tokens';

export default function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { active, children, setActive } = useActiveChild();
  const progress = useProgressStore(selectChildProgress(active?.id));
  const devDay = useProgressStore((s) => (active ? s.devCourseDay[active.id] : undefined));
  const [notice, setNotice] = useState<string | null>(null);

  const childId = active?.id;
  useEffect(() => {
    if (childId) void syncProgress(childId);
  }, [childId]);

  const level = active?.level ?? 1;
  const days = useMemo(() => getLevel(level).days, [level]);
  const today = clock.today();
  const current = active ? (devDay ?? courseDay(active.start_date, today)) : 1;
  const done = useMemo(() => {
    const set = new Set(Object.keys(progress.days));
    return (d: number) => set.has(dayKey(level, d));
  }, [progress.days, level]);
  // Test builds open the whole year; otherwise chapters open a week at a time.
  const openUpTo = isEveryDayOpen ? days.length : current;
  const next = nextDayToPlay(openUpTo, done, days.length);
  const doneDays = Object.values(progress.days).filter((d) => d.level === level);
  const stars = doneDays.reduce((sum, d) => sum + d.stars, 0);
  const localStreak = computeStreak(
    Object.values(progress.days).map((d) => d.completedOn),
    today,
  ).current;
  // The server's number wins when it was calculated for today; offline we show the local one.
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
        <Illustration slug={`buddy_${active.buddy}`} size={96} />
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
      {children.length > 1 ? (
        <View style={styles.switcher} accessibilityRole="radiogroup">
          {children.map((c) => (
            <Pressable
              key={c.id}
              accessibilityRole="radio"
              accessibilityLabel={`Play as ${c.first_name}`}
              accessibilityState={{ selected: c.id === active.id }}
              onPress={() => setActive(c.id)}
              style={[styles.child, c.id === active.id ? styles.childOn : styles.childOff]}
            >
              <Illustration slug={`buddy_${c.buddy}`} size={44} />
            </Pressable>
          ))}
        </View>
      ) : null}
      {notice ? (
        <View style={styles.notice}>
          <Banner tone="info" message={notice} />
        </View>
      ) : null}
      <TrailMap
        key={`${active.id}-${level}`}
        days={days}
        startDate={active.start_date}
        courseDay={openUpTo}
        isDone={done}
        nextDay={next}
        header={header}
        onOpen={(d) => {
          setNotice(null);
          router.push(`/play/${d.day}`);
        }}
        onLocked={(d, opensOn) =>
          setNotice(`Day ${d.day} opens on ${shortDate(opensOn)}. Come back then!`)
        }
      />
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.lg) }]}>
        <Button
          label="For grown-ups"
          variant="secondary"
          onPress={() => router.push('/grownups')}
        />
      </View>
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
    paddingTop: spacing.lg,
  },
  stat: { alignItems: 'center', minWidth: 64, gap: spacing.xs },
  hello: { flex: 1, alignItems: 'center' },
  switcher: {
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'center',
    paddingTop: spacing.sm,
  },
  child: {
    width: touch.child,
    height: 60,
    borderRadius: radius.lg,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  childOn: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  childOff: { borderColor: colors.border, backgroundColor: colors.surface },
  notice: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm },
  footer: { paddingHorizontal: spacing.xl, paddingTop: spacing.md },
});
