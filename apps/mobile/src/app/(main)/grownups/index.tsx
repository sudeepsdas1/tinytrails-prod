import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Banner, Button, Card, Chip, Screen, Text } from '@/components/ui';
import { signOut } from '@/features/auth/auth';
import { useSession } from '@/features/auth/session';
import { formatTime, shiftTime } from '@/features/onboarding/validation';
import {
  useChildren,
  useParentSettings,
  useReminder,
  useActiveChild,
  useRemoveChild,
} from '@/features/profiles/hooks';
import { speak } from '@/features/voice/speak';
import { track } from '@/features/analytics/analytics';
import { registerForPush, unregisterPush } from '@/features/notifications/push';
import { scheduleDailyReminder } from '@/features/notifications/reminder';
import { isDevMenuEnabled } from '@/lib/env';
import { apiFetch, ApiUnavailable } from '@/lib/api';
import { LeaderboardSettings } from '@/features/leaderboard/LeaderboardSettings';
import { KidCard } from '@/features/profiles/KidCard';
import { useProgressStore } from '@/features/progress/store';
import { friendlyError } from '@/lib/supabase';
import { colors, spacing } from '@/theme/tokens';

export default function GrownUps() {
  const router = useRouter();
  const email = useSession((s) => s.email);
  const children = useChildren();
  const settings = useParentSettings();
  const reminder = useReminder();
  const { active, setActive } = useActiveChild();
  const activeId = active?.id ?? null;
  const removeChild = useRemoveChild();
  const [removing, setRemoving] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const deleteAccount = async () => {
    setDeleting(true);
    setError(null);
    try {
      const res = await apiFetch('/v1/account', { method: 'DELETE' });
      if (!res.ok) throw new Error('Could not delete the account. Please try again.');
      for (const c of children.data ?? []) useProgressStore.getState().resetChild(c.id);
      await signOut().catch(() => undefined);
      router.replace('/');
    } catch (e) {
      setError(
        e instanceof ApiUnavailable
          ? 'Account deletion needs the Tiny Trails server, which is not set up in this build yet. Email us to have it done.'
          : friendlyError(e),
      );
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  useEffect(() => {
    track({ name: 'parent_screen_view', params: { screen: 'grownups' } });
  }, []);

  const applyReminder = (enabled: boolean, localTime: string) => {
    reminder.save.mutate(
      { enabled, local_time: `${localTime}:00` },
      {
        onError: fail,
        onSuccess: () => {
          track({ name: 'reminder_changed', params: { enabled } });
          void scheduleDailyReminder(enabled, localTime).then((result) => {
            setNote(
              result === 'no-permission'
                ? 'Notifications are switched off for this app in your phone settings, so the reminder cannot show.'
                : null,
            );
            if (enabled && result === 'scheduled') void registerForPush();
            if (!enabled) void unregisterPush();
          });
        },
      },
    );
  };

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

      <Text variant="heading">Kids</Text>
      {(children.data ?? []).map((c) => (
        <KidCard
          key={c.id}
          child={c}
          active={c.id === activeId}
          canRemove={(children.data?.length ?? 0) > 1}
          confirming={removing === c.id}
          busy={removeChild.isPending}
          onEdit={() => router.push({ pathname: '/grownups/edit-child', params: { id: c.id } })}
          onMakeActive={() => setActive(c.id)}
          onAskRemove={() => setRemoving(c.id)}
          onCancelRemove={() => setRemoving(null)}
          onConfirmRemove={() =>
            removeChild.mutate(c.id, {
              onSuccess: () => {
                useProgressStore.getState().resetChild(c.id);
                setRemoving(null);
              },
              onError: fail,
            })
          }
        />
      ))}
      {(children.data?.length ?? 0) < 6 ? (
        <Button
          label="Add a child"
          variant="secondary"
          onPress={() => router.push('/grownups/add-child')}
        />
      ) : null}

      <Card style={styles.card}>
        <Text variant="heading">Learning</Text>
        <Text variant="body" color={colors.textSecondary}>
          What {active?.first_name ?? 'your child'} has met so far, and the year ahead.
        </Text>
        <Button label="Learning progress" onPress={() => router.push('/grownups/progress')} />
        <Button label="Syllabus" variant="secondary" onPress={() => router.push('/grownups/syllabus')} />
      </Card>

      <Card style={styles.card}>
        <Text variant="heading">Voice</Text>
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
        <Text variant="caption" color={colors.textSecondary}>
          Every line is spoken in one recorded voice. Choose how fast it talks.
        </Text>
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
          <Chip label="On" selected={!!r?.enabled} onPress={() => applyReminder(true, time)} />
          <Chip
            label="Off"
            selected={r ? !r.enabled : false}
            onPress={() => applyReminder(false, time)}
          />
        </View>
        {r?.enabled ? (
          <View style={styles.wrap}>
            <Button
              label="−15 min"
              variant="secondary"
              onPress={() => applyReminder(true, shiftTime(time, -15))}
            />
            <Text variant="heading">{formatTime(time)}</Text>
            <Button
              label="+15 min"
              variant="secondary"
              onPress={() => applyReminder(true, shiftTime(time, 15))}
            />
          </View>
        ) : null}
        <Text variant="caption" color={colors.textSecondary}>
          A gentle reminder on this phone at the time you choose. It never mentions your
          child&apos;s name.
        </Text>
        {note ? <Banner tone="info" message={note} /> : null}
      </Card>

      {active ? <LeaderboardSettings child={active} /> : null}

      <Card style={styles.card}>
        <Text variant="heading">Privacy and terms</Text>
        <View style={styles.wrap}>
          <Button
            label="Privacy Policy"
            variant="secondary"
            onPress={() => router.push('/privacy')}
          />
          <Button label="Terms of Use" variant="secondary" onPress={() => router.push('/terms')} />
        </View>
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
        {confirmDelete ? (
          <View style={styles.gap}>
            <Banner message="This permanently deletes your account, every child profile and all progress. It cannot be undone." />
            <Button
              label="Yes, delete everything"
              loading={deleting}
              onPress={() => void deleteAccount()}
            />
            <Button
              label="Keep my account"
              variant="secondary"
              onPress={() => setConfirmDelete(false)}
            />
          </View>
        ) : (
          <Button
            label="Delete my account"
            variant="ghost"
            onPress={() => setConfirmDelete(true)}
          />
        )}
      </Card>
      {isDevMenuEnabled ? (
        <>
          <Button
            label="Testing tools"
            variant="ghost"
            onPress={() => router.push('/grownups/testing')}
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
