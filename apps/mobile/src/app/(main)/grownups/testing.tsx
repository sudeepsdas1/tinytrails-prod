import { getLevel } from '@tinytrails/content';
import { Redirect, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { Banner, Button, Card, Screen, Text, TextField } from '@/components/ui';
import { describeSpeed, describeStartup, trailLite, trailSpeed } from '@/features/trail3d/perf';
import { describe3d, read3dState, reset3d } from '@/features/trail3d/safety';
import { useActiveChild } from '@/features/profiles/hooks';
import { useProgressStore } from '@/features/progress/store';
import { courseDay } from '@/features/progress/unlock';
import { clock } from '@/lib/clock';
import { isDevMenuEnabled } from '@/lib/env';
import { colors, spacing } from '@/theme/tokens';

/** Test builds only. Jump to any chapter, pretend a later day, or clear this child's local progress. */
export default function TestingTools() {
  const router = useRouter();
  const { active } = useActiveChild();
  const [value, setValue] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [status3d, setStatus3d] = useState('Checking...');
  useEffect(() => {
    void read3dState().then((v) => setStatus3d(describe3d(v)));
  }, [message]);
  const devDay = useProgressStore((s) => (active ? s.devCourseDay[active.id] : undefined));
  if (!isDevMenuEnabled || !active) return <Redirect href="/grownups" />;

  const total = getLevel(active.level).days.length;
  const n = Number(value);
  const valid = Number.isInteger(n) && n >= 1 && n <= total;
  const real = courseDay(active.start_date, clock.today());
  const store = useProgressStore.getState();

  return (
    <Screen footer={<Button label="Back" onPress={() => router.back()} />}>
      <Text variant="title" accessibilityRole="header">
        Testing tools
      </Text>
      <Text variant="body" color={colors.textSecondary}>
        For test builds only. {active.first_name} is on Level {active.level}. Real course day:{' '}
        {real}
        {devDay ? `, pretending day ${devDay}` : ''}.
      </Text>
      {message ? <Banner tone="info" message={message} /> : null}
      <Card style={styles.card}>
        <TextField
          label={`Day number (1 to ${total})`}
          value={value}
          onChangeText={setValue}
          keyboardType="number-pad"
          maxLength={3}
        />
        <Button
          label="Play this day now"
          disabled={!valid}
          onPress={() => router.push(`/day/${n}`)}
        />
        <Button
          label="Pretend it is this day"
          variant="secondary"
          disabled={!valid}
          onPress={() => {
            store.setDevCourseDay(active.id, n);
            setMessage(`The trail now behaves as if it were day ${n}.`);
          }}
        />
        <Button
          label="Use the real date"
          variant="ghost"
          onPress={() => {
            store.setDevCourseDay(active.id, undefined);
            setMessage('Back to the real date.');
          }}
        />
      </Card>
      <Card style={styles.card}>
        <Text variant="heading">3D trail</Text>
        <Text variant="body" color={colors.textSecondary}>
          If the app closed twice in a row while the 3D trail was starting, or 3D failed, the flat trail is used.
          This lets the 3D trail be tried again on the next visit to the trail.
        </Text>
        <Text variant="body" accessibilityLabel={`3D trail status: ${status3d}`}>
          {`Status: ${status3d}`}
        </Text>
        <Text variant="body">{`Speed: ${describeSpeed(trailSpeed())}`}</Text>
        <Text variant="body">{`Opening: ${describeStartup()}`}</Text>
        <Text variant="body">{`Quality: ${trailLite() ? 'light (this phone is slower, so less is drawn)' : 'full'}`}</Text>
        <Button
          label="Try the 3D trail again"
          variant="secondary"
          onPress={() => {
            void reset3d();
            setMessage('The 3D trail will be tried again.');
          }}
        />
      </Card>
      <Card style={styles.card}>
        <Text variant="heading">Rewards</Text>
        <Text variant="body" color={colors.textSecondary}>
          Plays the 3D toffee, the jar and the golden toffee on demand.
        </Text>
        <Button label="Rewards preview" variant="secondary" onPress={() => router.push('/grownups/rewards')} />
      </Card>
      <Card style={styles.card}>
        <Text variant="heading">Reset</Text>
        <Text variant="body" color={colors.textSecondary}>
          Clears finished days saved on this phone for {active.first_name}. Nothing on the
          server is deleted.
        </Text>
        <Button
          label="Clear local progress"
          variant="secondary"
          onPress={() => {
            store.resetChild(active.id);
            setMessage('Local progress cleared.');
          }}
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.md } });
