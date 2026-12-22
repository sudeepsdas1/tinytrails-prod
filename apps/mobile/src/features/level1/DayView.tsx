import { Illustration } from '@tinytrails/art';
import type { Level1Activity, Level1Day } from '@tinytrails/content';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui';
import { colors, radius, spacing, touch } from '@/theme/tokens';
import { TopBar } from '@/features/nav/TopBar';
import { BuddyFace } from './BuddyFace';
import { derivePlan, type Option } from './derive';
import { Picture } from './Picture';
import { ToffeeJar } from './ToffeeJar';

/** The picture on an activity's card: the first thing the child will tap, when there is one. */
export function cardPicture(a: Level1Activity): Option | null {
  const plan = derivePlan(a);
  switch (plan.mode) {
    case 'rounds': {
      const r = plan.rounds[0];
      return r?.show?.[0] ?? r?.options[0] ?? null;
    }
    case 'count':
      return { id: 'c', word: plan.word };
    case 'speak':
      return plan.glyph ? { id: 'g', glyph: plan.glyph } : { id: 'w', word: plan.word ?? a.title };
    case 'sort':
      return plan.items[0]?.option ?? null;
    case 'paint':
      return { id: 'p', word: plan.picture };
    case 'feed':
      return { id: 'f', word: plan.animal };
    case 'position':
      return { id: 'm', word: plan.mover };
    case 'cups':
      return { id: 'c', word: 'cup' };
    case 'memory':
      return plan.items[0] ? { id: 'm', word: plan.items[0] } : null;
    case 'jigsaw':
      return { id: 'j', word: plan.picture };
    case 'timer':
      return plan.steps[0]?.option ?? { id: 't', word: 'hands_clap' };
    case 'clap':
      return { id: 'c', word: 'hands_clap' };
    case 'draw':
      return plan.glyph ? { id: 'g', glyph: plan.glyph } : { id: 'd', word: 'crayon' };
  }
}

const titleOf = (a: Level1Activity) => a.title.replace(/^Quick replay: /, '');

/**
 * The start of a day: the top bar (name, streak, all toffees), the day's own toffee jar, the
 * buddy's face, then one card per activity stacked down the screen (tap any, in any order). The
 * day ends when all are done; its jar's toffees are then part of the total in the top bar.
 */
export function DayView({
  day,
  activities,
  buddy,
  done,
  toffees,
  onPick,
}: {
  day: Level1Day;
  activities: Level1Activity[];
  buddy: string;
  done: number[];
  /** Toffees in this day's jar (the top bar shows the total of every day). */
  toffees: number;
  onPick: (order: number) => void;
}) {
  return (
    <View style={styles.root}>
      <TopBar />
      <View style={styles.top}>
        <View style={styles.dayTag}>
          <Text variant="heading">{`Day ${day.journeyDay}`}</Text>
        </View>
        <View style={styles.jar} accessibilityLabel={`${toffees} toffees today`}>
          <ToffeeJar count={toffees} size={52} />
          <Text variant="caption" color={colors.textSecondary}>
            Today
          </Text>
        </View>
      </View>
      <View style={styles.buddy}>
        <BuddyFace buddy={buddy} size={150} background={colors.background} />
        <Text variant="title" center accessibilityRole="header">
          {day.title}
        </Text>
      </View>
      <View style={styles.cards}>
        {activities.map((a, i) => {
          const isDone = done.includes(a.order);
          const pic = cardPicture(a);
          return (
            <Pressable
              key={a.id}
              accessibilityRole="button"
              accessibilityLabel={`${titleOf(a)}${isDone ? ', done' : ''}`}
              onPress={() => onPick(a.order)}
              style={({ pressed }) => [
                styles.card,
                isDone && styles.cardDone,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.number}>
                <Text variant="bodyStrong">{i + 1}</Text>
              </View>
              <View style={styles.pic}>
                {pic ? <Picture option={pic} size={64} /> : <Illustration slug="play" size={48} />}
              </View>
              <Text variant="bodyStrong" style={styles.cardTitle} numberOfLines={2}>
                {titleOf(a)}
              </Text>
              {isDone ? <Illustration slug="check" size={32} /> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.lg, paddingBottom: spacing.xl },
  top: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: spacing.lg },
  jar: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  dayTag: {
    backgroundColor: colors.peach,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  buddy: { alignItems: 'center', gap: spacing.sm },
  // A little narrower than the screen, centred.
  cards: { gap: spacing.md, alignSelf: 'center', width: '88%' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: touch.child,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 3,
    borderColor: colors.border,
  },
  cardDone: { backgroundColor: '#E6F7EF', borderColor: colors.success },
  pressed: { opacity: 0.8 },
  number: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.peach,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pic: { width: 72, height: 72, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { flex: 1 },
});
