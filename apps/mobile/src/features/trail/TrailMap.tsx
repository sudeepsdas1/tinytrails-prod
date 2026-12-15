import type { Day } from '@tinytrails/content';
import { Illustration } from '@tinytrails/art';
import { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Text } from '@/components/ui';
import { shortDate } from '@/features/progress/dates';
import { opensOnDate } from '@/features/progress/unlock';
import { colors, spacing, touch } from '@/theme/tokens';
import { buildTrailRows, ROW_HEIGHT, rowOffsets, windingOffset, type TrailRow } from './rows';

export type NodeState = 'done' | 'open' | 'locked';

interface Props {
  days: readonly Day[];
  startDate: string;
  /** The course day the child is on today (chapters open a week at a time). */
  courseDay: number;
  /** Day numbers finished. */
  isDone: (day: number) => boolean;
  /** The chapter to highlight as today's. */
  nextDay: number;
  onOpen: (day: Day) => void;
  onLocked: (day: Day, opensOn: string) => void;
  header?: React.ReactElement;
}

export function TrailMap({
  days,
  startDate,
  courseDay,
  isDone,
  nextDay,
  onOpen,
  onLocked,
  header,
}: Props) {
  const { width } = useWindowDimensions();
  const rows = useMemo(() => buildTrailRows(days), [days]);
  const offsets = useMemo(() => rowOffsets(rows), [rows]);
  const amplitude = Math.min(110, width * 0.26);
  const startRow = useMemo(
    () => Math.max(0, rows.findIndex((r) => r.kind === 'day' && r.day.day === nextDay) - 3),
    [rows, nextDay],
  );

  const renderItem = ({ item }: { item: TrailRow }) => {
    if (item.kind === 'month') {
      return (
        <View style={[styles.monthRow, { height: ROW_HEIGHT.month }]}>
          <Text variant="heading" color={colors.ink}>
            Month {item.month}
          </Text>
        </View>
      );
    }
    if (item.kind === 'week') {
      return (
        <View style={[styles.weekRow, { height: ROW_HEIGHT.week }]}>
          <View style={styles.weekPill}>
            <Text variant="bodyStrong">
              Week {item.week}: {item.theme}
            </Text>
          </View>
        </View>
      );
    }
    const { day, index } = item;
    const state: NodeState = isDone(day.day)
      ? 'done'
      : day.unlock.opensOnDay <= courseDay
        ? 'open'
        : 'locked';
    const x = windingOffset(index) * amplitude;
    const xPrev = index === 0 ? x : windingOffset(index - 1) * amplitude;
    const xNext = index === days.length - 1 ? x : windingOffset(index + 1) * amplitude;
    const opensOn = opensOnDate(startDate, day.unlock.opensOnDay);
    const isToday = state === 'open' && day.day === nextDay;
    const label =
      state === 'locked'
        ? `Day ${day.day}, ${day.title}. Opens on ${shortDate(opensOn)}.`
        : `Day ${day.day}, ${day.title}. ${state === 'done' ? 'Finished.' : 'Ready to play.'}`;
    return (
      <View style={{ height: ROW_HEIGHT.day, width }}>
        <PathSegments width={width} x={x} xPrev={xPrev} xNext={xNext} />
        <View style={[styles.nodeWrap, { left: width / 2 + x - touch.child / 2 }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={label}
            onPress={() => (state === 'locked' ? onLocked(day, opensOn) : onOpen(day))}
            style={[
              styles.node,
              state === 'done' && styles.nodeDone,
              state === 'open' && styles.nodeOpen,
              state === 'locked' && styles.nodeLocked,
              isToday && styles.nodeToday,
            ]}
          >
            <Illustration
              slug={state === 'done' ? 'star' : state === 'locked' ? 'lock' : 'play'}
              size={44}
            />
          </Pressable>
          <Text variant="caption" color={colors.textSecondary} center>
            {state === 'locked' ? shortDate(opensOn) : `Day ${day.day}`}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <FlatList
      data={rows}
      keyExtractor={(r) => r.key}
      renderItem={renderItem}
      ListHeaderComponent={header}
      getItemLayout={(_, i) => ({
        length: ROW_HEIGHT[rows[i]?.kind ?? 'day'],
        offset: offsets[i] ?? 0,
        index: i,
      })}
      initialScrollIndex={startRow}
      initialNumToRender={14}
      windowSize={9}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.content}
    />
  );
}

function PathSegments({
  width,
  x,
  xPrev,
  xNext,
}: {
  width: number;
  x: number;
  xPrev: number;
  xNext: number;
}) {
  const h = ROW_HEIGHT.day;
  const c = width / 2;
  return (
    <Svg width={width} height={h} style={StyleSheet.absoluteFill} pointerEvents="none">
      <Path
        d={`M ${c + xPrev} ${-h / 2} C ${c + xPrev} 0, ${c + x} 0, ${c + x} ${h / 2}`}
        stroke={colors.primaryLight}
        strokeWidth={12}
        strokeLinecap="round"
        strokeDasharray="2 18"
        fill="none"
      />
      <Path
        d={`M ${c + x} ${h / 2} C ${c + x} ${h}, ${c + xNext} ${h}, ${c + xNext} ${(3 * h) / 2}`}
        stroke={colors.primaryLight}
        strokeWidth={12}
        strokeLinecap="round"
        strokeDasharray="2 18"
        fill="none"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: spacing.xxxl },
  monthRow: { justifyContent: 'flex-end', alignItems: 'center', paddingBottom: spacing.sm },
  weekRow: { justifyContent: 'center', alignItems: 'center' },
  weekPill: {
    backgroundColor: colors.peach,
    borderRadius: 999,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  nodeWrap: { position: 'absolute', top: 6, width: touch.child, alignItems: 'center' },
  node: {
    width: touch.child,
    height: touch.child,
    borderRadius: touch.child / 2,
    borderWidth: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeDone: { backgroundColor: colors.yellow, borderColor: colors.ink },
  nodeOpen: { backgroundColor: colors.mint, borderColor: colors.ink },
  nodeLocked: { backgroundColor: colors.border, borderColor: colors.textSecondary, opacity: 0.8 },
  nodeToday: { borderColor: colors.primary, borderWidth: 8 },
});
