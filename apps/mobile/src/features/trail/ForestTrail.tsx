import { Illustration, hasIllustration } from '@tinytrails/art';
import type { OutlineEntry } from '@tinytrails/content';
import { useEffect, useMemo, useState } from 'react';
import {
  Animated,
  Easing,
  FlatList,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Text } from '@/components/ui';
import { Play3D } from '@/features/ui3d/Play3D';
import { colors, spacing, touch } from '@/theme/tokens';
import { giftForDay } from '@/features/gifts/gifts';
import { MONTH_SCENERY, propFor } from './scenery';
import { TrailGift } from './TrailGift';
import { useTrailWalk } from './walk';

export const DAY_ROW = 128;
const MONTH_ROW = 84;
/** Vertical centre of a day stop inside its row. */
const NODE_Y = 14 + touch.child / 2;

type Row =
  | { kind: 'month'; key: string; month: number; theme: string }
  | { kind: 'day'; key: string; entry: OutlineEntry; index: number };

export function buildForestRows(
  outline: readonly OutlineEntry[],
  themes: Record<number, string>,
): Row[] {
  const rows: Row[] = [];
  let month = 0;
  outline.forEach((entry, index) => {
    if (entry.month !== month) {
      month = entry.month;
      rows.push({ kind: 'month', key: `m${month}`, month, theme: themes[month] ?? '' });
    }
    rows.push({ kind: 'day', key: `d${entry.day}`, entry, index });
  });
  return rows;
}

const sway = (i: number) => Math.sin(i * 0.8);

/**
 * The buddy beside the next day. After a day is finished it waits on that day (`dx`, `dy` away)
 * until the trail is seen again (`go`), then walks to the next one.
 */
function Buddy({ buddy, dx, dy, go }: { buddy: string; dx: number; dy: number; go: boolean }) {
  const [walk] = useState(() => new Animated.Value(0));
  const [bob] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!dx && !dy) {
      walk.setValue(0);
      return;
    }
    walk.setValue(1);
    if (!go) return;
    const anim = Animated.timing(walk, {
      toValue: 0,
      duration: 1400,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: true,
    });
    anim.start();
    return () => anim.stop();
  }, [walk, dx, dy, go]);
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(bob, { toValue: 0, duration: 500, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [bob]);
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.buddy,
        {
          transform: [
            { translateX: walk.interpolate({ inputRange: [0, 1], outputRange: [0, dx] }) },
            {
              translateY: Animated.add(
                walk.interpolate({ inputRange: [0, 1], outputRange: [0, dy] }),
                bob.interpolate({ inputRange: [0, 1], outputRange: [0, -8] }),
              ),
            },
          ],
        },
      ]}
    >
      <Illustration slug={`buddy_${buddy}`} size={84} />
    </Animated.View>
  );
}

/** Size of the gift picture beside every 10th day. */
const GIFT_SIZE = 100;

/** The trail as a forest: a winding path, scenery that changes each month, a gift every 10th day. */
export function ForestTrail({
  outline,
  themes,
  buddy,
  nextDay,
  isDone,
  isOpen,
  onOpen,
  onLocked,
  header,
  paused = false,
}: {
  outline: readonly OutlineEntry[];
  themes: Record<number, string>;
  buddy: string;
  nextDay: number;
  isDone: (day: number) => boolean;
  /** False for days that are not open yet (only when WEEKLY_UNLOCK is on). */
  isOpen: (day: number) => boolean;
  onOpen: (day: number) => void;
  onLocked: (day: number) => void;
  header?: React.ReactElement;
  /** Another screen is on top (a day): the buddy's walk waits until the trail is seen again. */
  paused?: boolean;
}) {
  const { width } = useWindowDimensions();
  const rows = useMemo(() => buildForestRows(outline, themes), [outline, themes]);
  const amplitude = Math.min(110, width * 0.24);
  const walkFrom = useTrailWalk((s) => s.from);
  const clearWalk = useTrailWalk((s) => s.clear);
  const heights = useMemo(
    () => rows.map((r) => (r.kind === 'month' ? MONTH_ROW : DAY_ROW)),
    [rows],
  );
  const offsets = useMemo(
    () =>
      heights.reduce<number[]>(
        (acc, h, i) => (acc.push(i === 0 ? 0 : (acc[i - 1] ?? 0) + (heights[i - 1] ?? 0)), acc),
        [],
      ),
    [heights],
  );
  const startRow = Math.max(
    0,
    rows.findIndex((r) => r.kind === 'day' && r.entry.day === nextDay) - 2,
  );
  // The walk is over a moment after the trail is seen again.
  useEffect(() => {
    if (walkFrom === null || paused) return;
    const id = setTimeout(clearWalk, 1600);
    return () => clearTimeout(id);
  }, [walkFrom, paused, clearWalk]);

  const renderItem = ({ item }: { item: Row }) => {
    if (item.kind === 'month') {
      const toy = MONTH_SCENERY[item.month];
      return (
        <View style={[styles.monthRow, { height: MONTH_ROW, backgroundColor: toy?.ground }]}>
          <View style={styles.sign} accessibilityRole="header" accessible>
            <Text variant="heading">Month {item.month}</Text>
            <Text variant="caption" color={colors.textSecondary}>
              {item.theme}
            </Text>
          </View>
        </View>
      );
    }
    const { entry, index } = item;
    const x = sway(index) * amplitude;
    const xPrev = sway(index - 1) * amplitude;
    const done = isDone(entry.day);
    const open = isOpen(entry.day);
    const isNext = entry.day === nextDay;
    const prop = propFor(entry.month, index);
    const gift = giftForDay(entry.day);
    // The gift stands left of the stone (the buddy is on the right), or right past the buddy
    // where the path is too near the left edge.
    const giftLeft = width / 2 + x - touch.child / 2 - GIFT_SIZE * 0.82;
    const giftAt =
      giftLeft >= 0 ? giftLeft : width / 2 + x + touch.child / 2 + (isNext ? 84 : 0) - GIFT_SIZE * 0.12;
    const ground = MONTH_SCENERY[entry.month]?.ground;
    return (
      <View style={{ height: DAY_ROW, width, backgroundColor: ground }}>
        {index > 0 ? (
          <Svg width={width} height={DAY_ROW} style={StyleSheet.absoluteFill} pointerEvents="none">
            <Path
              d={`M ${width / 2 + xPrev} ${NODE_Y - DAY_ROW} C ${width / 2 + xPrev} ${NODE_Y - DAY_ROW / 2}, ${width / 2 + x} ${NODE_Y - DAY_ROW / 2}, ${width / 2 + x} ${NODE_Y}`}
              stroke="#F2D9A0"
              strokeWidth={22}
              strokeLinecap="round"
              fill="none"
            />
          </Svg>
        ) : null}
        <View
          style={[styles.prop, { left: width / 2 + prop.side * (amplitude + 90) - 40 }]}
          pointerEvents="none"
        >
          <Illustration slug={hasIllustration(prop.slug) ? prop.slug : 'trail_bush'} size={80} />
        </View>
        {gift ? (
          <View style={[styles.giftWrap, { left: giftAt }]}>
            <TrailGift day={entry.day} won={done} size={GIFT_SIZE} onPress={(d) => (open ? onOpen(d) : onLocked(d))} />
          </View>
        ) : null}
        <View style={[styles.nodeWrap, { left: width / 2 + x - touch.child / 2 }]}>
          {open && !done ? (
            // Open days are the 3D play button; only today's floats (one animation on screen).
            <Play3D
              width={touch.child}
              float={isNext}
              onPress={() => onOpen(entry.day)}
              accessibilityLabel={`Day ${entry.day}, ${entry.title}. Ready to play.`}
            />
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Day ${entry.day}, ${entry.title}. ${done ? 'Finished.' : 'Not open yet.'}`}
              onPress={() => (open ? onOpen(entry.day) : onLocked(entry.day))}
              style={[styles.node, done && styles.nodeDone]}
            >
              <Illustration slug={done ? 'star' : 'lock'} size={44} />
            </Pressable>
          )}
          <Text variant="caption" color={colors.textSecondary} center>{`Day ${entry.day}`}</Text>
        </View>
        {isNext ? (
          <View style={[styles.buddyAnchor, { left: width / 2 + x + touch.child / 2 + 4 }]}>
            <Buddy
              buddy={buddy}
              dx={walkFrom !== null && walkFrom === entry.day - 1 ? xPrev - x : 0}
              dy={walkFrom !== null && walkFrom === entry.day - 1 ? -DAY_ROW : 0}
              go={!paused}
            />
          </View>
        ) : null}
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
        length: heights[i] ?? DAY_ROW,
        offset: offsets[i] ?? 0,
        index: i,
      })}
      initialScrollIndex={startRow}
      initialNumToRender={12}
      windowSize={7}
      removeClippedSubviews
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  monthRow: { alignItems: 'center', justifyContent: 'center' },
  sign: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  prop: { position: 'absolute', top: 24 },
  nodeWrap: { position: 'absolute', top: 14, alignItems: 'center', gap: 2 },
  node: {
    width: touch.child,
    height: touch.child,
    borderRadius: touch.child / 2,
    backgroundColor: colors.primaryLight,
    borderWidth: 5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeDone: { backgroundColor: '#FFF3C4', borderColor: '#E6A800' },
  buddyAnchor: { position: 'absolute', top: -8 },
  buddy: {},
  giftWrap: { position: 'absolute', top: NODE_Y - GIFT_SIZE * 0.6 },
});
