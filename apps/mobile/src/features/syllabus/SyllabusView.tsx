import { Illustration } from '@tinytrails/art';
import { Image } from 'expo-image';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Card, Text } from '@/components/ui';
import { GIFT_ART, TROPHY_ART } from '@/features/gifts/art.generated';
import { DaySign } from '@/features/level1/ActivityHeader';
import { COLOR_HEX } from '@/features/level1/derive';
import { Picture } from '@/features/level1/Picture';
import { jarArt } from '@/features/rewards/art';
import { colors, fonts, radius, spacing } from '@/theme/tokens';
import {
  EVERY_DAY,
  monthItems,
  monthPlans,
  monthState,
  TOTAL_DAYS,
  TOTAL_MONTHS,
  yearGoals,
  type MonthItems,
  type MonthPlan,
  type MonthState,
  type YearGoal,
} from './syllabus';

const TONES = ['peach', 'sky', 'mint', 'lavender'] as const;
const TILE_COLOURS = ['#FFF1E3', '#E4F5FD', '#E3F7EF', '#F0EBFC', '#FFE8EE', '#FFF6D9', '#EAF4FF'];
const LETTER_TILES = [
  { face: '#FF8A7A', side: '#D9604F' },
  { face: '#6CC6F0', side: '#3E9BC6' },
  { face: '#FFD15C', side: '#D9A62C' },
  { face: '#7FD69A', side: '#4FAE6D' },
  { face: '#B48CF0', side: '#8762C6' },
];
const CARD_W = 264;
const GAP = 14;
/** Above this many numbers, the chips say "1 to 20" instead of every number. */
const MAX_NUMBER_CHIPS = 5;

/** A small 3D picture for each year tile (the same pictures as the trophies and gifts). */
const GOAL_ICON: Record<YearGoal['id'], number | undefined> = {
  letters: TROPHY_ART.letters?.still,
  counting: TROPHY_ART.numbers?.still,
  colours: TROPHY_ART.rainbow?.still,
  shapes: TROPHY_ART.crown?.still,
  positions: GIFT_ART.shape_sorter?.still,
  sizes: GIFT_ART.rings?.still,
  moreLess: jarArt(4),
};

function GoalTile({ goal, index }: { goal: YearGoal; index: number }) {
  const icon = GOAL_ICON[goal.id];
  return (
    <View
      style={[styles.yearTile, { backgroundColor: TILE_COLOURS[index % TILE_COLOURS.length] }]}
      accessible
      accessibilityRole="text"
      accessibilityLabel={`${goal.big} ${goal.label}`}
      testID={`year-${goal.id}`}
    >
      {icon ? <Image source={icon} style={styles.yearIcon} contentFit="contain" accessibilityIgnoresInvertColors /> : null}
      <Text style={styles.yearBig} numberOfLines={1} adjustsFontSizeToFit>
        {goal.big}
      </Text>
      <Text style={styles.yearLabel} numberOfLines={1} adjustsFontSizeToFit>
        {goal.label}
      </Text>
    </View>
  );
}

/** The year at a glance: equal tiles, two to a row, counted from the skills map. */
export function YearGoals({ name }: { name: string }) {
  const goals = useMemo(() => yearGoals(), []);
  const rows: YearGoal[][] = [];
  for (let i = 0; i < goals.length; i += 2) rows.push(goals.slice(i, i + 2));
  return (
    <Card style={styles.card} testID="year-goals">
      <Text variant="heading">In 1 year, {name} will meet</Text>
      <View style={styles.yearGrid}>
        {rows.map((row, r) => (
          <View key={r} style={[styles.yearRow, row.length === 1 && styles.yearRowSingle]}>
            {row.map((g, i) => (
              <GoalTile key={g.id} goal={g} index={r * 2 + i} />
            ))}
          </View>
        ))}
      </View>
      <Text style={styles.small}>
        {TOTAL_DAYS} short days in {TOTAL_MONTHS} themed months. Every day also: {EVERY_DAY}.
      </Text>
    </Card>
  );
}

/** One labelled line of a month card; the screen reader hears the whole list at once. */
function ItemRow({ label, said, children, testID }: { label: string; said: string; children: React.ReactNode; testID?: string }) {
  return (
    <View style={styles.itemRow} accessible accessibilityRole="text" accessibilityLabel={`${label}: ${said}`} testID={testID}>
      <Text style={styles.itemLabel}>{label}</Text>
      <View style={styles.itemBody}>{children}</View>
    </View>
  );
}

function LetterTile({ letter, index }: { letter: string; index: number }) {
  const tone = LETTER_TILES[index % LETTER_TILES.length]!;
  return (
    <View style={[styles.letterTile, { backgroundColor: tone.face, borderBottomColor: tone.side }]}>
      <Text style={styles.letterText}>{letter}</Text>
    </View>
  );
}

function Chip({ children, tone = 'plain' }: { children: React.ReactNode; tone?: 'plain' | 'number' }) {
  return (
    <View style={[styles.chip, tone === 'number' && styles.numberChip]}>
      <Text style={[styles.chipText, tone === 'number' && styles.numberChipText]}>{children}</Text>
    </View>
  );
}

/** The month's letters, numbers, colours, shapes and size words, as small toy pieces. */
function MonthPieces({ items }: { items: MonthItems }) {
  const { letters, numbers, moreLess, colours, shapes, sizePosition, tower } = items;
  const first = numbers[0];
  const last = numbers[numbers.length - 1];
  const manyNumbers = numbers.length > MAX_NUMBER_CHIPS;
  return (
    <View style={styles.pieces}>
      {letters.length ? (
        <ItemRow label="Letters" said={letters.join(', ')}>
          {letters.map((l, i) => (
            <LetterTile key={`${l}${i}`} letter={l} index={i} />
          ))}
        </ItemRow>
      ) : null}
      {numbers.length ? (
        <ItemRow label="Numbers" said={`${first} to ${last}${moreLess ? ', more and less' : ''}`}>
          {manyNumbers ? (
            <>
              <Chip tone="number">{first}</Chip>
              <Text style={styles.to}>to</Text>
              <Chip tone="number">{last}</Chip>
            </>
          ) : (
            numbers.map((n) => (
              <Chip key={n} tone="number">
                {n}
              </Chip>
            ))
          )}
          {moreLess ? <Chip>more and less</Chip> : null}
        </ItemRow>
      ) : null}
      {colours.length ? (
        <ItemRow label="Colours" said={colours.join(', ')}>
          {colours.map((c) => (
            <View key={c} style={[styles.colourDot, { backgroundColor: COLOR_HEX[c.toLowerCase()] ?? colors.border }]} />
          ))}
        </ItemRow>
      ) : null}
      {shapes.length ? (
        <ItemRow label="Shapes" said={shapes.join(', ')}>
          {shapes.map((s) => (
            <View key={s} style={styles.shape}>
              <Picture option={{ id: s, word: s }} size={26} />
            </View>
          ))}
        </ItemRow>
      ) : null}
      {sizePosition.length || tower ? (
        <ItemRow label="Size and position" said={[...sizePosition, ...(tower ? [`a tower of ${tower}`] : [])].join(', ')}>
          {sizePosition.map((w) => (
            <Chip key={w}>{w}</Chip>
          ))}
          {tower ? <Chip>tower of {tower}</Chip> : null}
        </ItemRow>
      ) : null}
    </View>
  );
}

function MonthTitle({ plan, beside = false }: { plan: MonthPlan; beside?: boolean }) {
  return (
    <View style={beside ? styles.flex : null}>
      <Text style={styles.theme} numberOfLines={2}>
        {plan.theme}
      </Text>
      <Text style={styles.kicker}>
        Days {plan.firstDay} to {plan.lastDay}
      </Text>
    </View>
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

/**
 * One month: a wooden "Month N" sign, its theme picture, the letters, numbers, colours, shapes and
 * size words of the curriculum's "What your child learns" list, and the month's golden gift. The
 * full view adds the curriculum's own words, row by row.
 */
export function MonthCard({ plan, state = 'later', detail = false }: { plan: MonthPlan; state?: MonthState; detail?: boolean }) {
  const done = state === 'done';
  const now = state === 'now';
  const items = useMemo(() => monthItems({ learns: plan.learns }), [plan.learns]);
  return (
    <Card
      tone={TONES[(plan.month - 1) % TONES.length]}
      style={[styles.month, !detail && styles.monthNarrow, now && styles.monthNow]}
      testID={`month-${plan.month}`}
      accessibilityLabel={`Month ${plan.month}: ${plan.theme}${done ? ', finished' : now ? ', this month' : ''}`}
    >
      {/* The full view has room for the title beside the sign; the narrow card puts it underneath. */}
      <View style={styles.monthTop}>
        <DaySign day={plan.month} label="Month" />
        {detail ? <MonthTitle plan={plan} beside /> : <View style={styles.flex} />}
        <View>
          <Illustration slug={plan.picture} size={detail ? 72 : 64} />
          {done ? (
            <View style={styles.tick}>
              <Illustration slug="check" size={20} />
            </View>
          ) : null}
        </View>
      </View>
      {detail ? null : <MonthTitle plan={plan} />}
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
      <MonthPieces items={items} />
      {detail ? (
        <View style={styles.rows}>
          <Text style={styles.rowsTitle}>In the curriculum&apos;s words</Text>
          {plan.rows.map((r) => (
            <View key={r.label} style={styles.row}>
              <Text style={styles.rowLabel}>{r.label}</Text>
              <Text style={styles.rowText}>{r.text}</Text>
            </View>
          ))}
        </View>
      ) : null}
      <ToyRow plan={plan} />
    </Card>
  );
}

/** A sandy path running behind the month cards, so the months read as one trail. */
function SandTrail() {
  return (
    <View pointerEvents="none" style={styles.trail}>
      <View style={styles.trailEdge} />
    </View>
  );
}

/** The onboarding preview: the year's goals, then the twelve months to swipe along. */
export function SyllabusPreview({ name }: { name: string }) {
  const plans = useMemo(() => monthPlans(), []);
  return (
    <View style={styles.root}>
      <YearGoals name={name} />
      <Text variant="bodyStrong">Month by month (swipe along the trail)</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_W + GAP}
        decelerationRate="fast"
        contentContainerStyle={styles.carousel}
        testID="month-carousel"
      >
        <SandTrail />
        {plans.map((p) => (
          <MonthCard key={p.month} plan={p} />
        ))}
      </ScrollView>
    </View>
  );
}

/**
 * The full syllabus: the year's goals and every month's plan. With a child's progress, the month
 * being played is highlighted and finished months are ticked.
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
  yearGrid: { gap: 10 },
  yearRow: { flexDirection: 'row', gap: 10 },
  yearRowSingle: { justifyContent: 'center' },
  yearTile: {
    flex: 1,
    maxWidth: '50%',
    height: 128,
    borderRadius: radius.md,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    shadowColor: '#3A2A10',
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  // the 3D pictures have wide see-through margins, so they are drawn larger than they look
  yearIcon: { width: 72, height: 72, marginTop: -10, marginBottom: -8 },
  yearBig: { fontFamily: fonts.extrabold, fontSize: 26, lineHeight: 32, color: colors.text, textAlign: 'center' },
  yearLabel: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 18, color: colors.textSecondary, textAlign: 'center' },
  carousel: { gap: GAP, paddingVertical: spacing.sm, paddingRight: spacing.lg },
  trail: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 44,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F3DDB0',
    justifyContent: 'flex-end',
  },
  trailEdge: { height: 5, borderBottomLeftRadius: 15, borderBottomRightRadius: 15, backgroundColor: '#E2C287' },
  month: { gap: spacing.sm },
  monthNarrow: { width: CARD_W },
  monthNow: { borderWidth: 3, borderColor: colors.primary },
  monthTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  tick: { position: 'absolute', right: -4, bottom: -4, backgroundColor: colors.white, borderRadius: 14, padding: 2 },
  kicker: { fontFamily: fonts.bold, fontSize: 12, lineHeight: 16, color: colors.textSecondary, textTransform: 'uppercase' },
  theme: { fontFamily: fonts.extrabold, fontSize: 16, lineHeight: 20, color: colors.text },
  pill: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.pill },
  pillNow: { backgroundColor: colors.primaryLight },
  pillDone: { backgroundColor: '#DDF3E7' },
  pillText: { fontFamily: fonts.bold, fontSize: 13, color: colors.text },
  pieces: { gap: 8 },
  itemRow: { gap: 3 },
  itemLabel: { fontFamily: fonts.bold, fontSize: 12, lineHeight: 15, color: colors.textSecondary, textTransform: 'uppercase' },
  itemBody: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 4 },
  letterTile: {
    width: 24,
    height: 28,
    borderRadius: 7,
    borderBottomWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  letterText: { fontFamily: fonts.extrabold, fontSize: 16, lineHeight: 20, color: colors.white },
  chip: {
    paddingHorizontal: 8,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 17, color: colors.text },
  numberChip: { minWidth: 30, backgroundColor: '#FFF6D9', borderColor: '#F2C35B' },
  numberChipText: { fontFamily: fonts.extrabold, fontSize: 15 },
  to: { fontFamily: fonts.bold, fontSize: 13, color: colors.textSecondary },
  colourDot: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: colors.ink },
  shape: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  rows: { gap: 4, paddingTop: 4, borderTopWidth: 1, borderTopColor: colors.border },
  rowsTitle: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 18, color: colors.textSecondary },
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
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  toy: { width: 48, height: 48 },
  toyText: { flex: 1, fontFamily: fonts.bold, fontSize: 13, lineHeight: 18, color: colors.text },
});
