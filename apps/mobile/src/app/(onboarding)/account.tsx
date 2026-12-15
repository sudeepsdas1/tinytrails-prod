import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Banner, Screen, Text } from '@/components/ui';
import { AuthPanel } from '@/features/auth/AuthPanel';
import { useSession } from '@/features/auth/session';
import { useOnboarding } from '@/features/onboarding/store';
import { finalizeOnboarding } from '@/features/profiles/api';
import { useActiveChildStore } from '@/features/profiles/hooks';
import { friendlyError, getSupabase } from '@/lib/supabase';
import { colors } from '@/theme/tokens';

export default function Account() {
  const router = useRouter();
  const client = useQueryClient();
  const { draft, reset } = useOnboarding();
  const setActive = useActiveChildStore((s) => s.setActiveChildId);
  const [error, setError] = useState<string | null>(null);

  async function onSignedIn() {
    setError(null);
    try {
      const { data } = await getSupabase().auth.getSession();
      const userId = data.session?.user.id ?? useSession.getState().userId;
      if (!userId) throw new Error('No session');
      const child = await finalizeOnboarding(userId, draft);
      setActive(child.id);
      reset();
      await client.invalidateQueries({ queryKey: ['children'] });
      router.replace('/home');
    } catch (e) {
      setError(friendlyError(e));
    }
  }

  return (
    <Screen>
      <Text variant="title" accessibilityRole="header">
        Create your grown-up account
      </Text>
      <Text variant="body" color={colors.textSecondary}>
        Your account keeps {draft.childName.trim() || 'your child'}&apos;s progress safe and lets
        you change phones.
      </Text>
      <AuthPanel onSignedIn={onSignedIn} />
      {error ? (
        <Banner message={`${error} Your answers are still saved. Please try again.`} />
      ) : null}
    </Screen>
  );
}
