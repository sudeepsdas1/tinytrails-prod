import { Illustration } from '@tinytrails/art';
import { Image } from 'expo-image';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Card, Text } from '@/components/ui';
import { GIFT_ART } from '@/features/gifts/art.generated';
import { colors, fonts, radius, spacing } from '@/theme/tokens';
import { EVERY_DAY, monthPlans, monthState, TOTAL_DAYS, TOTAL_MONTHS, yearGoals, type MonthPlan, type MonthState } from './syllabus';

const TONES = ['peach', 'sky', 'mint', 'lavender'] as const;
const DOTS = [colors.primary, colors.sky, colors.mint, colors.lavender, colors.pink, colors.yellow];
const TILE_COLOURS = ['#FFF1E3', '#E4F5FD', '#E3F7EF', '#F0EBFC', '#FFE8EE', '#FFF6D9'];
const CARD_W = 256;
const GAP = 12;

/** The year at a glance: how many letters, colours, shapes ... are met, from the skills map. */
export function YearGoals({ name }: { name: string }) {
  const goals = useMemo(() => yearGoals(), []);
  return (
    <Card style={styles.card} testID="year-goals">
      <Text variant="heading">In one year, {name} will meet</Text>
      <View style={styles.yearGrid}>
        {goals.map((g, i) => (
          <View key={g.label} style={[styles.yearTile, { backgroundColor: TILE_COLOURS[i % TILE_COLOURS.length] }]}>
            <Text style={styles.yearBig}>{g.big}</Text>
            <Text style={styles.yearLabel}>{g.label}</Text>
          </View>
        ))}
      </View>
      <Text style={styles.small}>
        {TOTAL_DAYS} short days in {TOTAL_MONTHS} themed months. Every day also: {EVERY_DAY}.
      </Text>
    </Card>
  );
}

function ToyRow({ plan }: { plan: MonthPlan }) {
  const art = plan.toyId ? GIFT_ART[plan.toyId] : undefined;
  return (
    <View style={styles.toyRow}>
      {art ? <Image source={art.still} style={styles.toy} contentFit="contain" accessibilityIgnoresInvertColors /> : null}
      <Text style={styles.toyText}>
        Golden gift on day {plan.lastDay}: {plan.toy}
      </Text>
    </View>
  );
}

/** One month: its theme and picture, the goals (headlines, or the full plan), and the month's toy. */
export function MonthCard({ plan, state = 'later', detail = false }: { plan: MonthPlan; state?: MonthState; detail?: boolean }) {
  const done = state === 'done';
  const now = state === 'now';
  const badge = (
    <View style={[styles.badge, done && styles.badgeDone, now && styles.badgeNow]}>
      {done ? <Illustration slug="check" size={22} /> : <Text style={[styles.badgeText, now && styles.badgeTextNow]}>{plan.month}</Text>}
    </View>
  );
  const kicker = (
    <Text style={styles.kicker}>
      Month {plan.month} · days {plan.firstDay} to {plan.lastDay}
    </Text>
  );
  const theme = <Text style={styles.theme}>{plan.theme}</Text>;
  return (
    <Card
      tone={TONES[(plan.month - 1) % TONES.length]}
      style={[styles.month, detail ? styles.monthWide : styles.monthNarrow, now && styles.monthNow]}
      testID={`month-${plan.month}`}
      accessibilityLabel={`Month ${plan.month}: ${plan.theme}${done ? ', finished' : now ? ', this month' : ''}`}
    >
      {detail ? (
        <View style={styles.monthHead}>
          {badge}
          <View style={styles.flex}>
            {kicker}
            {theme}
          </View>
          <Illustration slug={plan.picture} size={76} />
        </View>
      ) : (
        <>
          <View style={styles.monthTop}>
            {badge}
            <Illustration slug={plan.picture} size={72} />
          </View>
          <View>
            {kicker}
            {theme}
          </View>
        </>
      )}
      {now ? (
        <View style={[styles.pill, styles.pillNow]} testID={`month-${plan.month}-now`}>
          <Text style={styles.pillText}>This month</Text>
        </View>
      ) : null}
      {done ? (
        <View style={[styles.pill, styles.pillDone]} testID={`month-${plan.month}-done`}>
          <Text style={styles.pillText}>Finished</Text>
        </View>
      ) : null}
      {detail
        ? plan.rows.map((r) => (
            <View key={r.label} style={styles.row}>
              <Text style={styles.rowLabel}>{r.label}</Text>
              <Text style={styles.rowText}>{r.text}</Text>
            </View>
          ))
        : plan.goals.map((g, i) => (
            <View key={g} style={styles.goal}>
              <View style={[styles.dot, { backgroundColor: DOTS[i % DOTS.length] }]} />
              <Text style={styles.goalText}>{g}</Text>
            </View>
          ))}
      <ToyRow plan={plan} />
    </Card>
  );
}

/** The onboarding preview: the year's goals, then the twelve months to swipe through. */
export function SyllabusPreview({ name }: { name: string }) {
  const plans = useMemo(() => monthPlans(), []);
  return (
    <View style={styles.root}>
      <YearGoals name={name} />
      <Text variant="bodyStrong">Month by month (swipe)</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_W + GAP}
        decelerationRate="fast"
        contentContainerStyle={styles.carousel}
        testID="month-carousel"
      >
        {plans.map((p) => (
          <MonthCard key={p.month} plan={p} />
        ))}
      </ScrollView>
    </View>
  );
}

/**
 * The full syllabus: the year's goals and every month's plan in the curriculum's words. With a
 * child's progress, the month being played is highlighted and finished months are ticked.
 */
export function SyllabusView({ name, isDone, nextDay }: { name: string; isDone?: (day: number) => boolean; nextDay?: number }) {
  const plans = useMemo(() => monthPlans(), []);
  const states = useMemo(
    () => plans.map((p): MonthState => (isDone && nextDay ? monthState(p, isDone, nextDay) : 'later')),
    [plans, isDone, nextDay],
  );
  const current = plans.find((_, i) => states[i] === 'now');
  return (
    <View style={styles.root}>
      {current ? (
        <Text variant="body" color={colors.textSecondary}>
          {name} is on day {nextDay}, in month {current.month}: {current.theme}.
        </Text>
      ) : null}
      <YearGoals name={name} />
      {plans.map((p, i) => (
        <MonthCard key={p.month} plan={p} state={states[i]} detail />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.lg },
  card: { gap: spacing.sm },
  flex: { flex: 1 },
  small: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 20, color: colors.textSecondary },
  yearGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  yearTile: { width: '31%', flexGrow: 1, borderRadius: radius.md, paddingVertical: 10, paddingHorizontal: 8, alignItems: 'center' },
  yearBig: { fontFamily: fonts.extrabold, fontSize: 24, lineHeight: 30, color: colors.text },
  yearLabel: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 17, color: colors.textSecondary, textAlign: 'center' },
  carousel: { gap: GAP, paddingVertical: spacing.sm, paddingRight: spacing.lg },
  month: { gap: spacing.sm },
  monthNarrow: { width: CARD_W },
  monthWide: {},
  monthNow: { borderWidth: 3, borderColor: colors.primary },
  monthHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  monthTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  badge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.border,
  },
  badgeDone: { backgroundColor: '#DDF3E7', borderColor: colors.mint },
  badgeNow: { backgroundColor: colors.primary, borderColor: colors.primaryPressed },
  badgeText: { fontFamily: fonts.extrabold, fontSize: 16, color: colors.text },
  badgeTextNow: { color: colors.white },
  kicker: { fontFamily: fonts.bold, fontSize: 12, lineHeight: 16, color: colors.textSecondary, textTransform: 'uppercase' },
  theme: { fontFamily: fonts.extrabold, fontSize: 18, lineHeight: 24, color: colors.text },
  pill: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.pill },
  pillNow: { backgroundColor: colors.primaryLight },
  pillDone: { backgroundColor: '#DDF3E7' },
  pillText: { fontFamily: fonts.bold, fontSize: 13, color: colors.text },
  goal: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  dot: { width: 10, height: 10, borderRadius: 5, marginTop: 7 },
  goalText: { flex: 1, fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22, color: colors.text },
  row: { gap: 0 },
  rowLabel: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 18, color: colors.textSecondary },
  rowText: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 21, color: colors.text },
  toyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: '#FFF4D6',
    borderWidth: 2,
    borderColor: '#F6D58B',
    borderRadius: radius.md,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  toy: { width: 72, height: 72 },
  toyText: { flex: 1, fontFamily: fonts.bold, fontSize: 14, lineHeight: 19, color: colors.text },
});
