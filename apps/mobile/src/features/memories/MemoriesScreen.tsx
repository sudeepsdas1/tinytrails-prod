import { Illustration, Placeholder, hasIllustration } from '@tinytrails/art';
import { level1Months } from '@tinytrails/content';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui';
import { selectDays, useLevel1Progress } from '@/features/level1/progress';
import { useActiveChild } from '@/features/profiles/hooks';
import { dayKey, selectChildProgress, useProgressStore } from '@/features/progress/store';
import { computeStreak } from '@/features/progress/streak';
import { clock } from '@/lib/clock';
import { colors, radius, spacing } from '@/theme/tokens';
import { TROPHIES, toysFrom, type Stats } from './trophies';

function ToyPicture({
  art,
  name,
  size,
  earned,
}: {
  art: string[];
  name: string;
  size: number;
  earned: boolean;
}) {
  const slug = art.find((a) => hasIllustration(a));
  return slug ? (
    <Illustration slug={slug} size={size} label={name} silhouette={!earned} />
  ) : (
    <View style={{ opacity: earned ? 1 : 0.35 }}>
      <Placeholder size={size} label={name} />
    </View>
  );
}

/** The treehouse: the toffee jar, the toys won at the end of each month, and trophies. */
export function MemoriesContent() {
  const { active } = useActiveChild();
  const progress = useProgressStore(selectChildProgress(active?.id));
  const level1 = useLevel1Progress(selectDays(active?.id));
  const toys = useMemo(() => toysFrom(level1Months), []);

  const stats: Stats = useMemo(() => {
    const days = Object.values(progress.days).filter((d) => d.level === 1);
    const perDay = Object.values(level1);
    return {
      daysDone: days.length,
      streak: computeStreak(
        days.map((d) => d.completedOn),
        clock.today(),
      ).current,
      toffees: perDay.reduce((n, d) => n + d.toffees, 0),
      goldenToffees: perDay.filter((d) => d.golden).length,
    };
  }, [progress.days, level1]);

  return (
    <View style={styles.root}>
      <View style={styles.house}>
        <Illustration slug="tab_memories" size={150} />
        <View style={styles.jar}>
          <Illustration slug="toffee_jar" size={72} />
          <Text variant="heading" accessibilityLabel={`${stats.toffees} toffees`}>
            {stats.toffees}
          </Text>
        </View>
      </View>

      <Text variant="heading" accessibilityRole="header">
        My toys
      </Text>
      <View style={styles.grid}>
        {toys.map((t) => {
          const earned = Boolean(progress.days[dayKey(1, t.day)]);
          return (
            <View
              key={t.month}
              style={styles.cell}
              accessible
              accessibilityLabel={earned ? t.name : `A toy to win on day ${t.day}`}
            >
              <ToyPicture art={t.art} name={t.name} size={84} earned={earned} />
              <Text variant="caption" color={colors.textSecondary} center numberOfLines={2}>
                {earned ? t.name : `Day ${t.day}`}
              </Text>
            </View>
          );
        })}
      </View>

      <Text variant="heading" accessibilityRole="header">
        Trophies
      </Text>
      <View style={styles.grid}>
        {TROPHIES.map((t) => {
          const earned = t.earned(stats);
          return (
            <View
              key={t.id}
              style={styles.cell}
              accessible
              accessibilityLabel={`${t.label}${earned ? '' : ', not yet'}`}
            >
              <Illustration slug={t.icon} size={64} silhouette={!earned} />
              <Text variant="caption" color={colors.textSecondary} center numberOfLines={2}>
                {t.label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.lg, padding: spacing.xl },
  house: {
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.peach,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  jar: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'center' },
  cell: { width: 96, alignItems: 'center', gap: spacing.xs },
});
