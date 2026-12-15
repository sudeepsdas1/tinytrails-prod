import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Banner, Button, Card, Chip, Screen, Text } from '@/components/ui';
import { signOut } from '@/features/auth/auth';
import { useSession } from '@/features/auth/session';
import { formatTime, shiftTime } from '@/features/onboarding/validation';
import {
  useChildren,
  useParentSettings,
  useReminder,
  useSetLevel,
} from '@/features/profiles/hooks';
import { ACCENTS, speak } from '@/features/voice/speak';
import { isDevMenuEnabled } from '@/lib/env';
import { friendlyError } from '@/lib/supabase';
import { colors, spacing } from '@/theme/tokens';

export default function GrownUps() {
  const router = useRouter();
  const email = useSession((s) => s.email);
  const children = useChildren();
  const settings = useParentSettings();
  const reminder = useReminder();
  const setLevel = useSetLevel();
  const [error, setError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  const fail = (e: unknown) => setError(friendlyError(e));
  const s = settings.data;
  const r = reminder.data;
  const time = r ? r.local_time.slice(0, 5) : '18:30';

  return (
    <Screen footer={<Button label="Done" onPress={() => router.back()} />}>
      <Text variant="title" accessibilityRole="header">
        Grown-ups
      </Text>
      {error ? <Banner message={error} /> : null}

      <Card style={styles.card}>
        <Text variant="heading">Children</Text>
        {(children.data ?? []).map((c) => (
          <View key={c.id} style={styles.gap}>
            <Text variant="bodyStrong">{c.first_name}</Text>
            <View style={styles.wrap} accessibilityRole="radiogroup">
              <Chip
                label="Level 1 (age 2)"
                selected={c.level === 1}
                onPress={() => setLevel.mutate({ id: c.id, level: 1 }, { onError: fail })}
              />
              <Chip
                label="Level 2 (age 3)"
                selected={c.level === 2}
                onPress={() => setLevel.mutate({ id: c.id, level: 2 }, { onError: fail })}
              />
            </View>
          </View>
        ))}
        {(children.data?.length ?? 0) < 6 ? (
          <Button
            label="Add a child"
            variant="secondary"
            onPress={() => router.push('/grownups/add-child')}
          />
        ) : null}
      </Card>

      <Card style={styles.card}>
        <Text variant="heading">Voice</Text>
        <View style={styles.wrap} accessibilityRole="radiogroup">
          {ACCENTS.map((a) => (
            <Chip
              key={a.value}
              label={a.label}
              selected={s?.voice_accent === a.value}
              onPress={() => settings.save.mutate({ voice_accent: a.value }, { onError: fail })}
            />
          ))}
        </View>
        <View style={styles.wrap} accessibilityRole="radiogroup">
          <Chip
            label="Gentle"
            selected={s?.voice_speed === 'gentle'}
            onPress={() => settings.save.mutate({ voice_speed: 'gentle' }, { onError: fail })}
          />
          <Chip
            label="Normal"
            selected={s?.voice_speed === 'normal'}
            onPress={() => settings.save.mutate({ voice_speed: 'normal' }, { onError: fail })}
          />
        </View>
        <Button
          label="Hear the voice"
          variant="secondary"
          onPress={() =>
            speak(
              'Hello! Let us go on an adventure.',
              s?.voice_accent ?? 'en-US',
              s?.voice_speed ?? 'gentle',
            )
          }
        />
      </Card>

      <Card style={styles.card}>
        <Text variant="heading">Daily reminder</Text>
        <View style={styles.wrap} accessibilityRole="radiogroup">
          <Chip
            label="On"
            selected={!!r?.enabled}
            onPress={() => reminder.save.mutate({ enabled: true }, { onError: fail })}
          />
          <Chip
            label="Off"
            selected={r ? !r.enabled : false}
            onPress={() => reminder.save.mutate({ enabled: false }, { onError: fail })}
          />
        </View>
        {r?.enabled ? (
          <View style={styles.wrap}>
            <Button
              label="−15 min"
              variant="secondary"
              onPress={() =>
                reminder.save.mutate({ local_time: shiftTime(time, -15) }, { onError: fail })
              }
            />
            <Text variant="heading">{formatTime(time)}</Text>
            <Button
              label="+15 min"
              variant="secondary"
              onPress={() =>
                reminder.save.mutate({ local_time: shiftTime(time, 15) }, { onError: fail })
              }
            />
          </View>
        ) : null}
        <Text variant="caption" color={colors.textSecondary}>
          The time is saved to your account. Phone notifications are not switched on yet.
        </Text>
      </Card>

      <Card style={styles.card}>
        <Text variant="heading">Account</Text>
        <Text variant="body" color={colors.textSecondary}>
          {email ?? 'Signed in'}
        </Text>
        <Button
          label="Sign out"
          variant="secondary"
          loading={signingOut}
          onPress={() => {
            setSigningOut(true);
            signOut()
              .then(() => router.replace('/'))
              .catch(fail)
              .finally(() => setSigningOut(false));
          }}
        />
      </Card>
      {isDevMenuEnabled ? (
        <>
          <Button
            label="Testing tools"
            variant="ghost"
            onPress={() => router.push('/grownups/testing')}
          />
          <Button
            label="Activity preview"
            variant="ghost"
            onPress={() => router.push('/grownups/activities')}
          />
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  gap: { gap: spacing.sm },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, alignItems: 'center' },
});
