import { Illustration } from '@tinytrails/art';
import type { Level1Activity, Level1Day } from '@tinytrails/content';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Buddy3D } from '@/features/ui3d/Buddy3D';
import { colors, fonts, shadows, spacing, touch } from '@/theme/tokens';
import { DaySign } from './ActivityHeader';
import { derivePlan, type Option } from './derive';
import { Squishy } from './game/Squishy';
import { Picture } from './Picture';
import { ToffeeJar } from './ToffeeJar';

/** The picture on an activity's card: the first thing the child will tap, when there is one. No
 * text under it: the card's title is right beside it ("hands" under a sort card's picture spilled out). */
export function cardPicture(a: Level1Activity): Option | null {
  const pic = cardOption(a);
  return pic ? { ...pic, label: undefined } : null;
}

function cardOption(a: Level1Activity): Option | null {
  // "Meet the number 1", "Find the letter A and B": the card shows that number or letter.
  const sign = /\b(?:letter|number)s?\s+([A-Za-z]|\d{1,2})\b/i.exec(a.title)?.[1];
  if (sign) return { id: 'g', glyph: sign };
  const plan = derivePlan(a);
  switch (plan.mode) {
    case 'rounds': {
      // What the round shows (the apples to count), else its right answer: never a shuffled wrong
      // answer (a "C" on "Find A and B") or a dark shadow or hole.
      const r = plan.rounds[0];
      if (!r) return null;
      const shown = r.show?.find((o) => !o.silhouette && !o.faded && !o.tint);
      const right = r.options.find((o) => r.right.includes(o.id));
      return shown ?? right ?? r.options[0] ?? null;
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
      return { id: 'c', word: 'magic_cup' }; // the game's own cup, not a mug
    case 'memory':
      return plan.items[0] ? { id: 'm', word: plan.items[0], one: true } : null;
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

/** The visible card height: lighter than before, while the touch area stays 88 dp (see `hitSlop`). */
export const CARD_HEIGHT = 72;
const CARD_GAP = 12;
const CARD_SLOP = (touch.child - CARD_HEIGHT) / 2;

/** The next game to play: the first one not done yet (or the first, on a finished day). */
export function nextOrder(activities: Level1Activity[], done: number[]): number | undefined {
  return (activities.find((a) => !done.includes(a.order)) ?? activities[0])?.order;
}

/** One game of the day: its picture on a small raised tile, the name, "with grown-up", the minutes and a star once done. */
function ActivityCard({ activity, done, onPress }: { activity: Level1Activity; done: boolean; onPress: () => void }) {
  const pic = cardPicture(activity);
  const together = activity.type === 'parent';
  const title = titleOf(activity);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}${together ? ', with a grown-up' : ''}, ${activity.minutes} minutes${done ? ', done' : ''}`}
      onPress={onPress}
      hitSlop={{ top: CARD_SLOP, bottom: CARD_SLOP }}
      style={({ pressed }) => [styles.card, done && styles.cardDone, pressed && styles.pressed]}
    >
      <View style={[styles.tile, done && styles.tileDone]}>
        {pic ? <Picture option={pic} size={42} /> : <Illustration slug="play" size={36} />}
      </View>
      <View style={styles.words}>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {title}
        </Text>
        <View style={styles.meta}>
          {together ? (
            <View style={styles.heart}>
              <Illustration slug="heart" size={14} />
              <Text style={styles.heartText}>With grown-up</Text>
            </View>
          ) : null}
          <Text style={styles.minutes}>{`${activity.minutes} min`}</Text>
        </View>
      </View>
      {done ? (
        <View style={styles.star} testID={`done-${activity.order}`}>
          <Illustration slug="star" size={30} />
        </View>
      ) : null}
    </Pressable>
  );
}

/** The back button's visible size; `slop` brings its touch area to 88 dp. */
const BACK_SIZE = 64;

/**
 * The day screen's footer: the back button in the bottom-left corner and the 3D play button
 * (passed as `children`) in the middle. An empty column on the right keeps the play button centred.
 */
export function DayFooter({ onBack, children }: { onBack: () => void; children: ReactNode }) {
  return (
    <View style={styles.footer}>
      <View style={styles.footerSide}>
        <Squishy
          accessibilityLabel="Back to the trail"
          onPress={onBack}
          rounded={BACK_SIZE / 2}
          face="#FFF6E5"
          lip="#E8C79A"
          faceStyle={styles.back}
          slop={(touch.child - BACK_SIZE) / 2}
        >
          <Illustration slug="back" size={36} />
        </Squishy>
      </View>
      {children}
      <View style={styles.footerSide} />
    </View>
  );
}

/**
 * The start of a day, on the forest stage: the wooden day sign on the left, the child's buddy in
 * the middle (its 3D head, which wiggles hello), today's toffee jar on the right, the day's title,
 * then one slim card per game (tap any, in any order). The back button and the 3D play button sit
 * in the screen's footer (`DayFooter`, see the day route).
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
  /** Toffees in this day's jar (the trail shows the total of every day). */
  toffees: number;
  onPick: (order: number) => void;
}) {
  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View style={styles.side}>
          <DaySign day={day.journeyDay} />
        </View>
        <View style={styles.buddy}>
          <Buddy3D buddy={buddy} size={128} />
        </View>
        <View style={[styles.side, styles.sideRight]} accessible accessibilityLabel={`${toffees} toffees today`}>
          <ToffeeJar count={toffees} size={64} />
          <Text style={styles.today}>Today</Text>
        </View>
      </View>
      <Text style={styles.dayTitle} accessibilityRole="header" numberOfLines={2}>
        {day.title.charAt(0).toUpperCase() + day.title.slice(1)}
      </Text>
      <View style={styles.cards}>
        {activities.map((a) => (
          <ActivityCard key={a.id} activity={a} done={done.includes(a.order)} onPress={() => onPick(a.order)} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.md, paddingBottom: spacing.lg },
  header: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  side: { width: 92, alignItems: 'flex-start', gap: spacing.sm },
  sideRight: { alignItems: 'center', gap: 0 },
  footer: { flexDirection: 'row', alignItems: 'center' },
  footerSide: { flex: 1, alignItems: 'flex-start', paddingLeft: spacing.xs },
  back: { width: BACK_SIZE, height: BACK_SIZE },
  buddy: { flex: 1, alignItems: 'center' },
  today: { fontFamily: fonts.bold, fontSize: 13, color: colors.text },
  dayTitle: { fontFamily: fonts.extrabold, fontSize: 22, lineHeight: 28, color: colors.text, textAlign: 'center' },
  // A little narrower than the screen, centred.
  cards: { gap: CARD_GAP, alignSelf: 'center', width: '92%' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    height: CARD_HEIGHT,
    paddingHorizontal: spacing.sm + 2,
    borderRadius: 20,
    backgroundColor: '#FFFFFFF2',
    ...shadows.card,
  },
  cardDone: { backgroundColor: '#EFFAF3' },
  pressed: { transform: [{ scale: 0.98 }] },
  tile: {
    width: 54,
    height: 54,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF3DF',
    borderBottomWidth: 4,
    borderBottomColor: '#EBCB9C',
  },
  tileDone: { backgroundColor: '#DFF3E6', borderBottomColor: '#A9D9B8' },
  words: { flex: 1, gap: 3 },
  cardTitle: { fontFamily: fonts.extrabold, fontSize: 17, lineHeight: 22, color: colors.text },
  meta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  heart: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, backgroundColor: '#FFE3EC' },
  heartText: { fontFamily: fonts.bold, fontSize: 12, lineHeight: 16, color: '#B83A64' },
  minutes: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 16, color: colors.textSecondary },
  star: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFF3C4' },
});
