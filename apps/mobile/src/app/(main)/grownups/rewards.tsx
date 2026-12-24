import { Redirect, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Screen, Text } from '@/components/ui';
import { warmSounds } from '@/features/audio/sounds';
import { GoldenFinish } from '@/features/level1/GoldenFinish';
import { ToffeeJar } from '@/features/level1/ToffeeJar';
import { TopBar } from '@/features/nav/TopBar';
import { EVERYDAY_COLOURS, JAR_MAX, randomToffeeColour, type ToffeeColour } from '@/features/rewards/art';
import { centreWithin, type ViewHandle } from '@/features/rewards/measure';
import { ToffeeArt } from '@/features/rewards/ToffeeArt';
import { ToffeeFlight, type Point } from '@/features/rewards/ToffeeFlight';
import { isDevMenuEnabled } from '@/lib/env';
import { colors, spacing } from '@/theme/tokens';

/** Test builds only: plays the toffee rewards on demand, to check how they look and how smooth they are. */
export default function RewardsPreview() {
  const router = useRouter();
  const rootRef = useRef<ViewHandle>(null);
  const fromRef = useRef<ViewHandle>(null);
  const jarRef = useRef<ViewHandle>(null);
  const [count, setCount] = useState(2);
  const [flights, setFlights] = useState<{ id: number; from: Point; to: Point; colour: ToffeeColour }[]>([]);
  const [golden, setGolden] = useState(0);
  useEffect(() => {
    const id = setTimeout(() => warmSounds(['pop', 'plink', 'golden', 'chime']), 1200);
    return () => clearTimeout(id);
  }, []);
  if (!isDevMenuEnabled) return <Redirect href="/grownups" />;

  const earn = async () => {
    const [from, to] = await Promise.all([centreWithin(fromRef.current, rootRef.current), centreWithin(jarRef.current, rootRef.current)]);
    if (from && to) setFlights((f) => [...f, { id: Date.now(), from, to, colour: randomToffeeColour() }]);
  };

  if (golden)
    return (
      <Screen footer={<Button label="Back to the preview" onPress={() => setGolden(0)} />}>
        <TopBar />
        <GoldenFinish key={golden} toffees={8} summary="Preview of the end of a day." />
      </Screen>
    );

  return (
    <Screen scroll={false} footer={<Button label="Back" onPress={() => router.back()} />}>
      <View ref={rootRef} collapsable={false} style={styles.root}>
        <TopBar jar={<ToffeeJar ref={jarRef} count={count} size={50} />} />
        <View style={styles.row}>
          {[...EVERYDAY_COLOURS, 'gold' as const].map((c) => (
            <ToffeeArt key={c} colour={c} size={72} />
          ))}
        </View>
        <View style={styles.row}>
          {[0, 3, 6, JAR_MAX].map((n) => (
            <ToffeeJar key={n} count={n} size={72} />
          ))}
        </View>
        <View ref={fromRef} collapsable={false} style={styles.from}>
          <Text variant="body" color={colors.textSecondary} center>
            Toffees pop out from here
          </Text>
        </View>
        <Button label="Earn a toffee" onPress={() => void earn()} />
        <Button label="Golden toffee (end of day)" variant="secondary" onPress={() => setGolden(Date.now())} />
        <Button label="Empty the jar" variant="ghost" onPress={() => setCount(0)} />
        {flights.map((f) => (
          <ToffeeFlight
            key={f.id}
            from={f.from}
            to={f.to}
            colour={f.colour}
            size={120}
            endSize={30}
            onLanded={() => {
              setCount((c) => c + 1);
              setFlights((all) => all.filter((x) => x.id !== f.id));
            }}
          />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, gap: spacing.md },
  row: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  from: { height: 120, alignItems: 'center', justifyContent: 'center' },
});
