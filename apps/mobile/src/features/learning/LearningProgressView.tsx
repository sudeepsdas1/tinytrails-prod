import { level1Outline, level1Skills, type SkillItem } from '@tinytrails/content';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Card, Text } from '@/components/ui';
import { colors, fonts, radius, spacing } from '@/theme/tokens';
import { selectTries, usePracticeStore } from './practice';
import { learningProgress, summarySentence, type AreaProgress, type LearningProgress } from './progress';
import { ColourDot, ShapeIcon, Tile } from './SkillIcons';

const TOTAL_DAYS = level1Outline.length;

function Bar({ share, colour = colors.primary }: { share: number; colour?: string }) {
  return (
    <View style={styles.bar} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(share * 100) }}>
      <View style={[styles.barFill, { width: `${Math.max(share > 0 ? 3 : 0, share * 100)}%`, backgroundColor: colour }]} />
    </View>
  );
}

/** "the letter K", "the number 7", "red", "in and out". */
export function itemName(areaId: string, item: SkillItem): string {
  if (areaId === 'letters') return `the letter ${item.label}`;
  if (areaId === 'numbers') return `the number ${item.label}`;
  if (areaId === 'shapes') return `the ${item.label}`;
  return item.label;
}

function Met({ p }: { p: AreaProgress }) {
  const met = new Set(p.learned.map((i) => i.id));
  const well = new Set(p.well.map((i) => i.id));
  const id = p.area.id;
  if (id === 'letters' || id === 'numbers')
    return (
      <View style={styles.wrap}>
        {p.area.items.map((i) => (
          <Tile key={i.id} label={i.label} met={met.has(i.id)} well={well.has(i.id)} />
        ))}
      </View>
    );
  if (id === 'colours')
    return (
      <View style={styles.wrap}>
        {p.area.items.map((i) => (
          <ColourDot key={i.id} colour={i.label} met={met.has(i.id)} />
        ))}
      </View>
    );
  if (id === 'shapes')
    return (
      <View style={styles.wrap}>
        {p.area.items.map((i) => (
          <ShapeIcon key={i.id} shape={i.label} met={met.has(i.id)} />
        ))}
      </View>
    );
  // Words and the small areas: the items met, as chips (the newest twelve words).
  const shown = id === 'words' ? p.learned.slice(-12) : p.area.items;
  return (
    <View style={styles.wrap}>
      {shown.map((i) => (
        <View key={i.id} style={[styles.chip, met.has(i.id) ? styles.chipMet : styles.chipLater]}>
          <Text style={[styles.chipText, !met.has(i.id) && styles.chipTextLater]}>{i.label}</Text>
        </View>
      ))}
      {id === 'words' && p.learned.length === 0 ? <Text style={styles.small}>The first words come on day {p.area.items[0]?.day ?? 1}.</Text> : null}
    </View>
  );
}

function AreaCard({ p }: { p: AreaProgress }) {
  const pct = Math.round(p.share * 100);
  return (
    <Card style={styles.card} testID={`area-${p.area.id}`}>
      <View style={styles.areaHead}>
        <Text variant="heading" style={styles.flex}>
          {p.area.label}
        </Text>
        <Text style={styles.pct}>{pct}%</Text>
      </View>
      <Bar share={p.share} />
      <Text style={styles.small}>
        {p.learned.length} of {p.area.items.length} learned
        {p.learned.length > 0 ? ` · ${p.well.length} practised well` : ''}
      </Text>
      <Met p={p} />
      {p.next ? (
        <Text style={styles.next}>
          Coming next: {itemName(p.area.id, p.next)}, on day {p.next.day}.
        </Text>
      ) : (
        <Text style={styles.next}>Everything in this area has been met.</Text>
      )}
      {p.again.slice(0, 2).map((i) => (
        <View key={i.id} style={styles.again}>
          <Text style={styles.againTitle}>Practise again: {itemName(p.area.id, i)}</Text>
          <Text style={styles.small}>{i.tip}</Text>
        </View>
      ))}
    </Card>
  );
}

export function useLearningProgress(childId: string | undefined, isDone: (day: number) => boolean): LearningProgress {
  const tries = usePracticeStore(selectTries(childId));
  return useMemo(() => learningProgress(level1Skills, isDone, tries), [isDone, tries]);
}

/**
 * The grown-ups' Learning progress page: where the child is on the year's journey, one card per
 * skill area (a bar, what has been met, what comes next), and gentle "practise again" tips. No
 * scores and nothing marked wrong: an item is "practised well" when its last two tries had at most
 * one wrong tap between them.
 */
export function LearningProgressView({
  name,
  childId,
  isDone,
  daysDone,
  nextDay,
  onSyllabus,
}: {
  name: string;
  childId: string;
  isDone: (day: number) => boolean;
  daysDone: number;
  nextDay: number;
  onSyllabus: () => void;
}) {
  const p = useLearningProgress(childId, isDone);
  return (
    <View style={styles.root}>
      <Card style={styles.card} tone="peach">
        <Text variant="heading">
          Day {Math.min(nextDay, TOTAL_DAYS)} of {TOTAL_DAYS}
        </Text>
        <Bar share={daysDone / TOTAL_DAYS} colour={colors.mint} />
        <Text variant="body">{summarySentence(name, p)}</Text>
        <View style={styles.totals}>
          <View style={styles.total}>
            <Text style={styles.totalNum}>
              {p.learnedCount} of {p.totalCount}
            </Text>
            <Text style={styles.small}>learned so far</Text>
          </View>
          <View style={styles.total}>
            <Text style={styles.totalNum}>
              {p.wellCount} of {p.learnedCount}
            </Text>
            <Text style={styles.small}>practised well</Text>
          </View>
        </View>
        <Button label="See the full syllabus" variant="secondary" onPress={onSyllabus} />
      </Card>
      {p.areas.map((a) => (
        <AreaCard key={a.area.id} p={a} />
      ))}
      <Text style={styles.small}>
        &ldquo;Learned&rdquo; means the day that first teaches it is finished. &ldquo;Practised well&rdquo; means the last two tries took at most one wrong tap. Progress is kept on this phone.
      </Text>
    </View>
  );
}

/**
 * A short card for the end of a day: four counts (letters, numbers, colours, shapes met so far) in
 * one row. The full page is in the grown-ups area, behind the gate, so this card has no link.
 */
export function LearningSummaryCard({ childId, isDone }: { childId: string; isDone: (day: number) => boolean }) {
  const p = useLearningProgress(childId, isDone);
  const pick = p.areas.filter((a) => ['letters', 'numbers', 'colours', 'shapes'].includes(a.area.id));
  return (
    <Card style={styles.summaryCard} testID="learning-summary">
      <Text style={styles.summaryTitle}>Learning so far</Text>
      <View style={styles.summaryRow}>
        {pick.map((a) => (
          <View key={a.area.id} style={styles.summaryItem}>
            <Text style={styles.summaryNum}>
              {a.learned.length}/{a.area.items.length}
            </Text>
            <Text style={styles.summaryLabel}>{a.area.id === 'numbers' ? 'Numbers' : a.area.label}</Text>
          </View>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.lg },
  card: { gap: spacing.sm },
  flex: { flex: 1 },
  areaHead: { flexDirection: 'row', alignItems: 'center' },
  pct: { fontFamily: fonts.extrabold, fontSize: 18, color: colors.primaryPressed },
  bar: { height: 12, borderRadius: 6, backgroundColor: '#F1E6D8', overflow: 'hidden' },
  barFill: { height: 12, borderRadius: 6 },
  small: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 20, color: colors.textSecondary },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingVertical: spacing.xs },
  chip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill },
  chipMet: { backgroundColor: '#DDF3E7' },
  chipLater: { backgroundColor: '#F7F1E8' },
  chipText: { fontFamily: fonts.bold, fontSize: 14, color: colors.text },
  chipTextLater: { color: '#B5A894' },
  next: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 21, color: colors.text },
  again: { backgroundColor: '#FFF6E5', borderRadius: radius.md, padding: spacing.md, gap: 2 },
  againTitle: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  totals: { flexDirection: 'row', gap: spacing.lg, paddingVertical: spacing.xs },
  total: { flex: 1 },
  totalNum: { fontFamily: fonts.extrabold, fontSize: 22, color: colors.text },
  summaryCard: { gap: spacing.xs, paddingVertical: spacing.sm },
  summaryTitle: { fontFamily: fonts.bold, fontSize: 14, color: colors.textSecondary, textAlign: 'center' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-around' },
  summaryItem: { alignItems: 'center' },
  summaryNum: { fontFamily: fonts.extrabold, fontSize: 18, lineHeight: 22, color: colors.text },
  summaryLabel: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16, color: colors.textSecondary },
});
