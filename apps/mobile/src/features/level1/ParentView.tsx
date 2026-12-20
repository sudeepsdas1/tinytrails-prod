import { Illustration } from '@tinytrails/art';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { Level1Activity } from '@tinytrails/content';
import { Button, Card, Text } from '@/components/ui';
import { colors, radius, spacing, touch } from '@/theme/tokens';

/**
 * A parent card in three screens. 1) The child hands the phone over (press and hold, which a
 * small child will not do by accident). 2) The grown-up reads the card. 3) The phone goes back
 * to the child. Nothing here can fail.
 */
export function ParentView({
  activity,
  buddy,
  say,
  onFinish,
}: {
  activity: Level1Activity;
  buddy: string;
  say: (t: string) => void;
  onFinish: (outcome: 'done' | 'later') => void;
}) {
  const [phase, setPhase] = useState<'handover' | 'card' | 'handback'>('handover');
  const outcome = useRef<'done' | 'later'>('done');
  const hold = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    if (phase === 'handover') say('Give the phone to your grown-up.');
    if (phase === 'handback') say('Yay! Well done!');
    // phase-driven
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);
  useEffect(() => () => clearTimeout(hold.current), []);

  if (phase === 'handover')
    return (
      <View style={styles.center}>
        <Illustration slug="parent" size={200} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Grown-up: press and hold to open the card"
          onPressIn={() => {
            hold.current = setTimeout(() => setPhase('card'), 1200);
          }}
          onPressOut={() => clearTimeout(hold.current)}
          style={styles.hold}
        >
          <Illustration slug="lock" size={72} />
        </Pressable>
      </View>
    );

  if (phase === 'card')
    return (
      <View style={styles.card}>
        <Text variant="title" accessibilityRole="header">
          {activity.title}
        </Text>
        <Card tone="mint" style={styles.gap}>
          <Text variant="bodyStrong">Say this</Text>
          <Text variant="body">{activity.voice}</Text>
        </Card>
        <Card style={styles.gap}>
          <Text variant="bodyStrong">What to do</Text>
          {activity.steps.map((s, i) => (
            <Text key={i} variant="body">{`${i + 1}. ${s}`}</Text>
          ))}
        </Card>
        <Card tone="peach" style={styles.gap}>
          <Text variant="bodyStrong">Why it helps</Text>
          <Text variant="caption" color={colors.textSecondary}>
            {activity.whyItHelps}
          </Text>
        </Card>
        <Button
          label="We did it"
          onPress={() => {
            outcome.current = 'done';
            setPhase('handback');
          }}
        />
        <Button
          label="Maybe later"
          variant="ghost"
          onPress={() => {
            outcome.current = 'later';
            setPhase('handback');
          }}
        />
      </View>
    );

  return (
    <View style={styles.center}>
      <Illustration slug={`buddy_${buddy}`} size={180} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Done"
        onPress={() => onFinish(outcome.current)}
        style={styles.tick}
      >
        <Illustration slug="check" size={72} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: spacing.xl },
  card: { gap: spacing.md },
  gap: { gap: spacing.xs },
  hold: {
    minWidth: touch.child,
    minHeight: touch.child,
    padding: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 4,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tick: {
    minWidth: touch.child,
    minHeight: touch.child,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
