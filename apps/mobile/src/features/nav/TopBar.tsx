import { Illustration } from '@tinytrails/art';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui';
import { MuteButton } from '@/features/level1/Controls';
import { selectDays, totalToffees, useLevel1Progress } from '@/features/level1/progress';
import { useActiveChild } from '@/features/profiles/hooks';
import { ToffeeArt } from '@/features/rewards/ToffeeArt';
import { selectChildProgress, useProgressStore } from '@/features/progress/store';
import { selectStoryRecords, storyToffees, useStoryStore } from '@/features/stories/store';
import { computeStreak } from '@/features/progress/streak';
import { clock } from '@/lib/clock';
import { colors, fonts, radius, shadows, spacing } from '@/theme/tokens';

/** Height of the slim bar (and of the sound button beside it). */
export const TOP_BAR_HEIGHT = 52;

/** The child's day streak (the server's when it is from today) and all toffees ever earned. */
export function useChildStats() {
  const { active } = useActiveChild();
  const progress = useProgressStore(selectChildProgress(active?.id));
  const level1Days = useLevel1Progress(selectDays(active?.id));
  const serverStreak = useProgressStore((s) => (active ? s.serverStreak[active.id] : undefined));
  const stories = useStoryStore(selectStoryRecords(active?.id));
  const today = clock.today();
  const localStreak = computeStreak(
    Object.values(progress.days).map((d) => d.completedOn),
    today,
  ).current;
  return {
    name: active?.first_name ?? '',
    streak: serverStreak?.today === today ? serverStreak.current : localStreak,
    // Day toffees plus one for each story question answered (kept on the phone).
    toffees: totalToffees(level1Days) + storyToffees(stories),
  };
}

/**
 * The slim bar at the top of the trail and of a day: the sound button, then "Hi, name!" with the
 * streak and the toffee total. Toffees earned in a day's jar are added to this total. Inside a game,
 * pass `jar` (today's toffee jar) to show it in place of the total, so toffees can fly into it.
 */
export function TopBar({ paddingTop = 0, jar }: { paddingTop?: number; jar?: ReactNode }) {
  const { name, streak, toffees } = useChildStats();
  return (
    <View style={[styles.header, { paddingTop }]} pointerEvents="box-none">
      <MuteButton size={TOP_BAR_HEIGHT} />
      <View style={styles.bar}>
        <Text style={styles.hello} accessibilityRole="header" numberOfLines={1}>
          {`Hi, ${name}!`}
        </Text>
        <View style={[styles.chip, styles.chipStreak]} accessibilityLabel={`${streak} day streak`}>
          <Illustration slug="flame" size={24} />
          <Text style={styles.chipText}>{streak}</Text>
        </View>
        {jar ?? (
          <View style={[styles.chip, styles.chipToffee]} accessibilityLabel={`${toffees} toffees`}>
            <ToffeeArt colour="mango" size={34} />
            <Text style={styles.chipText}>{toffees}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  bar: {
    flex: 1,
    height: TOP_BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingLeft: spacing.lg,
    paddingRight: spacing.xs + 2,
    borderRadius: radius.pill,
    backgroundColor: '#FFFFFFF0',
    ...shadows.card,
  },
  hello: { flex: 1, fontFamily: fonts.extrabold, fontSize: 19, lineHeight: 24, color: colors.text },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    height: 40,
    paddingLeft: 2,
    paddingRight: 10,
    borderRadius: radius.pill,
  },
  chipStreak: { backgroundColor: '#FFEBD6' },
  chipToffee: { backgroundColor: '#F3E6DA' },
  chipText: { fontFamily: fonts.extrabold, fontSize: 17, lineHeight: 22, color: colors.text },
});
