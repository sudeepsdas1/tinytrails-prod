import { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui';
import { centreWithin, type ViewHandle } from '@/features/rewards/measure';
import { ToffeeFlight, type Point } from '@/features/rewards/ToffeeFlight';
import { colors, spacing } from '@/theme/tokens';
import { ALL_DONE } from './howto';
import { ToffeeJar } from './ToffeeJar';

const GOLD_SIZE = 200;
/** How long the screen settles before the golden toffee pops up. */
const SETTLE_MS = 450;

/** How long the cheer stays before `onFinished` (time to see the jar and hear the line). */
const AFTER_LANDING_MS = 1800;

/**
 * The end of a day: the big golden toffee pops up spinning, then flies into today's jar with a
 * trail of sparkles and a happy sound. The jar wobbles and counts it; then the day's summary shows.
 * `played` shows the finished state straight away (coming back after opening a gift).
 */
export function GoldenFinish({
  toffees,
  summary,
  played = false,
  onFinished,
}: {
  toffees: number;
  summary: string;
  played?: boolean;
  onFinished?: () => void;
}) {
  const rootRef = useRef<ViewHandle>(null);
  const startRef = useRef<ViewHandle>(null);
  const jarRef = useRef<ViewHandle>(null);
  const [flight, setFlight] = useState<{ from: Point; to: Point } | null>(null);
  const [landed, setLanded] = useState(played);
  const [cheer] = useState(() => new Animated.Value(played ? 1 : 0));
  const finished = useRef(onFinished);
  useEffect(() => {
    finished.current = onFinished;
  }, [onFinished]);

  useEffect(() => {
    if (played) return;
    let live = true;
    // Let the screen finish appearing first: on slower phones, opening the screen and starting
    // the animation in the same moment made the first frames stutter.
    const id = setTimeout(() => {
      void Promise.all([centreWithin(startRef.current, rootRef.current), centreWithin(jarRef.current, rootRef.current)]).then(
        ([from, to]) => {
          if (!live) return;
          if (from && to) setFlight({ from, to });
          else setLanded(true);
        },
      );
    }, SETTLE_MS);
    return () => {
      live = false;
      clearTimeout(id);
    };
  }, [played]);

  useEffect(() => {
    if (!landed || played) return;
    Animated.timing(cheer, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    const id = setTimeout(() => finished.current?.(), AFTER_LANDING_MS);
    return () => clearTimeout(id);
  }, [landed, cheer, played]);

  const count = toffees + (landed ? 1 : 0);
  return (
    <View ref={rootRef} collapsable={false} style={styles.root}>
      <View ref={startRef} collapsable={false} style={styles.start}>
        <Animated.View style={{ opacity: cheer, transform: [{ scale: cheer.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) }] }}>
          <Text variant="title" center accessibilityRole="header">
            {ALL_DONE}
          </Text>
        </Animated.View>
      </View>
      <View style={styles.row} accessibilityLabel={`${count} toffees today`}>
        <ToffeeJar ref={jarRef} count={count} size={120} />
        <Text variant="heading">{`+${count}`}</Text>
      </View>
      <Text variant="body" color={colors.textSecondary} center>
        {summary}
      </Text>
      {flight ? (
        <ToffeeFlight
          from={flight.from}
          to={flight.to}
          colour="gold"
          size={GOLD_SIZE}
          endSize={40}
          holdMs={1100}
          onLanded={() => setLanded(true)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center', gap: spacing.lg, paddingTop: spacing.lg },
  start: { height: GOLD_SIZE, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
});
