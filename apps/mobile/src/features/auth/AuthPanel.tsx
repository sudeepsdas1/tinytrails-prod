import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Banner, Button, Text } from '@/components/ui';
import { isGoogleConfigured } from '@/lib/env';
import { friendlyError } from '@/lib/supabase';
import { colors, spacing } from '@/theme/tokens';
import {
  AuthCancelled,
  AuthUnavailable,
  isAppleAvailable,
  signInWithApple,
  signInWithGoogle,
} from './auth';

/** Google and Apple (iOS) sign-in for parents. Calls onSignedIn once Supabase has a session. */
export function AuthPanel({ onSignedIn }: { onSignedIn: () => void | Promise<void> }) {
  const [busy, setBusy] = useState<null | 'google' | 'apple'>(null);
  const [error, setError] = useState<string | null>(null);
  const [apple, setApple] = useState(false);

  useEffect(() => {
    void isAppleAvailable().then(setApple);
  }, []);

  async function run(kind: 'google' | 'apple', action: () => Promise<void>) {
    setBusy(kind);
    setError(null);
    try {
      await action();
      await onSignedIn();
    } catch (e) {
      if (e instanceof AuthCancelled) return;
      setError(e instanceof AuthUnavailable ? e.message : friendlyError(e));
    } finally {
      setBusy(null);
    }
  }

  return (
    <View style={styles.gap}>
      {isGoogleConfigured ? (
        <Button
          label="Continue with Google"
          variant="secondary"
          loading={busy === 'google'}
          disabled={busy !== null}
          onPress={() => void run('google', signInWithGoogle)}
        />
      ) : (
        <Text variant="caption" color={colors.textSecondary} center>
          Sign-in is not set up in this build yet.
        </Text>
      )}
      {apple ? (
        <Button
          label="Continue with Apple"
          variant="secondary"
          loading={busy === 'apple'}
          disabled={busy !== null}
          onPress={() => void run('apple', signInWithApple)}
        />
      ) : null}
      <Text variant="caption" color={colors.textSecondary} center>
        Grown-ups only. We never ask for a child&apos;s email.
      </Text>
      {error ? <Banner message={error} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({ gap: { gap: spacing.md } });
