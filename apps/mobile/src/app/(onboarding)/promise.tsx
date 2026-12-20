import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Illustration } from '@tinytrails/art';
import { Card, Text } from '@/components/ui';
import { useSession } from '@/features/auth/session';
import { OnboardingShell } from '@/features/onboarding/OnboardingShell';
import { useActiveChildStore } from '@/features/profiles/hooks';
import { finalizeOnboarding } from '@/features/profiles/api';
import { useOnboarding } from '@/features/onboarding/store';
import { friendlyError } from '@/lib/supabase';
import { useQueryClient } from '@tanstack/react-query';
import { colors, spacing } from '@/theme/tokens';

const PROMISES = [
  {
    title: 'No ads and no chatting',
    text: 'Children never see ads, talk to anyone, or follow links out of the app.',
  },
  {
    title: 'Only what we need',
    text: "We keep your child's first name or nickname, birth month and year, a buddy, and their progress. Nothing else about your child.",
  },
  {
    title: 'Saved securely online',
    text: "Your account and your child's progress are stored on our server so they are safe if you change phones.",
  },
  {
    title: 'Grown-ups stay in charge',
    text: 'Settings and the account are behind a question only a grown-up can answer.',
  },
];

export default function PromiseScreen() {
  const router = useRouter();
  const client = useQueryClient();
  const { draft, update, reset } = useOnboarding();
  const userId = useSession((s) => s.userId);
  const setActive = useActiveChildStore((s) => s.setActiveChildId);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function next() {
    if (!userId) {
      router.push('/account');
      return;
    }
    // Already signed in (returning parent finishing setup): save right away.
    setBusy(true);
    setError(null);
    try {
      const child = await finalizeOnboarding(userId, draft);
      setActive(child.id);
      reset();
      await client.invalidateQueries({ queryKey: ['children', userId] });
      router.replace('/home');
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <OnboardingShell
      step={4}
      title="Our promise to you"
      nextLabel={userId ? "Let's begin" : 'Continue'}
      nextDisabled={!draft.consented}
      loading={busy}
      error={error}
      onNext={() => void next()}
    >
      <View style={styles.list}>
        {PROMISES.map((p) => (
          <Card key={p.title} tone="mint" style={styles.card}>
            <Text variant="bodyStrong">{p.title}</Text>
            <Text variant="caption" color={colors.textSecondary}>
              {p.text}
            </Text>
          </Card>
        ))}
      </View>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: draft.consented }}
        accessibilityLabel="I confirm I am this child's parent or legal guardian, and I agree to the Privacy Policy and Terms of Use"
        onPress={() => update({ consented: !draft.consented })}
        style={styles.consent}
      >
        <View style={[styles.box, draft.consented && styles.boxOn]}>
          {draft.consented ? <Illustration slug="check" size={24} /> : null}
        </View>
        <Text variant="body" style={styles.consentText}>
          I confirm I am this child&apos;s parent or legal guardian, and I agree to the{' '}
          <Link href="/privacy" style={styles.link}>
            Privacy Policy
          </Link>{' '}
          and{' '}
          <Link href="/terms" style={styles.link}>
            Terms of Use
          </Link>
          .
        </Text>
      </Pressable>
    </OnboardingShell>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
  card: { gap: spacing.xs },
  consent: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start', minHeight: 56 },
  consentText: { flex: 1 },
  box: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 3,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  link: { color: colors.primary, textDecorationLine: 'underline', fontWeight: '700' },
});
