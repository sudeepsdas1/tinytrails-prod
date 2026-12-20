import { Illustration } from '@tinytrails/art';
import type { Level1Activity, Level1Day } from '@tinytrails/content';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui';
import { colors, radius, spacing, touch } from '@/theme/tokens';
import { ToffeeJar } from './ToffeeJar';

/** Art for each kind of card. Icons carry the meaning for a child who cannot read yet. */
export const cardIcon = (a: Level1Activity): string =>
  a.type === 'parent' ? 'parent' : a.type === 'revision' ? 'speaker' : 'play';

/**
 * The start of a day: the buddy in the middle, a card for each activity (tap any, in any order)
 * and a big Start button that opens the next one not done yet. The day ends when all are done.
 */
export function DayView({
  day,
  buddy,
  done,
  toffees,
  onStart,
  onPick,
}: {
  day: Level1Day;
  buddy: string;
  done: number[];
  toffees: number;
  onStart: () => void;
  onPick: (order: number) => void;
}) {
  return (
    <View style={styles.root}>
      <View style={styles.top}>
        <View style={styles.dayTag}>
          <Text variant="heading">{`Day ${day.journeyDay}`}</Text>
        </View>
        <ToffeeJar count={toffees} />
      </View>
      <View style={styles.buddy}>
        <Illustration slug={`buddy_${buddy}`} size={170} />
        <Text variant="title" center accessibilityRole="header">
          {day.title}
        </Text>
      </View>
      <View style={styles.cards}>
        {day.activities.map((a) => {
          const isDone = done.includes(a.order);
          return (
            <Pressable
              key={a.id}
              accessibilityRole="button"
              accessibilityLabel={`${a.title}${isDone ? ', done' : ''}`}
              onPress={() => onPick(a.order)}
              style={[styles.card, isDone && styles.cardDone]}
            >
              <Illustration slug={cardIcon(a)} size={36} />
              {isDone ? (
                <View style={styles.tick}>
                  <Illustration slug="check" size={26} />
                </View>
              ) : null}
              <Text variant="caption" center numberOfLines={2}>
                {a.title.replace(/^Quick replay: /, '')}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Start"
        onPress={onStart}
        style={styles.start}
      >
        <Illustration slug="play" size={64} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, gap: spacing.lg },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dayTag: {
    backgroundColor: colors.peach,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  buddy: { alignItems: 'center', gap: spacing.sm },
  cards: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center' },
  card: {
    width: 84,
    minHeight: touch.child,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    padding: spacing.xs,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 3,
    borderColor: colors.border,
  },
  cardDone: { backgroundColor: '#E6F7EF', borderColor: colors.success },
  tick: { position: 'absolute', top: -10, right: -10 },
  start: {
    alignSelf: 'center',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
