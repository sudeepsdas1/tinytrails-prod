import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Banner, Button, Text, TextField } from '@/components/ui';
import { isGoogleConfigured } from '@/lib/env';
import { friendlyError } from '@/lib/supabase';
import { colors, spacing } from '@/theme/tokens';
import { validateEmail, validateOtp } from '@/features/onboarding/validation';
import {
  AuthCancelled,
  AuthUnavailable,
  isAppleAvailable,
  requestEmailCode,
  signInWithApple,
  signInWithGoogle,
  verifyEmailCode,
} from './auth';

/** Google, Apple (iOS) and email-code sign-in. Calls onSignedIn once Supabase has a session. */
export function AuthPanel({ onSignedIn }: { onSignedIn: () => void | Promise<void> }) {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [busy, setBusy] = useState<null | 'google' | 'apple' | 'email'>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [apple, setApple] = useState(false);

  useEffect(() => {
    void isAppleAvailable().then(setApple);
  }, []);

  async function run(kind: 'google' | 'apple' | 'email', action: () => Promise<void>) {
    setBusy(kind);
    setError(null);
    try {
      await action();
    } catch (e) {
      if (e instanceof AuthCancelled) return;
      setError(e instanceof AuthUnavailable ? e.message : friendlyError(e));
    } finally {
      setBusy(null);
    }
  }

  const sendCode = () => {
    const problem = validateEmail(email);
    setFieldError(problem);
    if (problem) return;
    void run('email', async () => {
      await requestEmailCode(email);
      setCodeSent(true);
      setCode('');
    });
  };

  const verify = () => {
    const problem = validateOtp(code);
    setFieldError(problem);
    if (problem) return;
    void run('email', async () => {
      await verifyEmailCode(email, code);
      await onSignedIn();
    });
  };

  return (
    <View style={styles.gap}>
      {isGoogleConfigured ? (
        <Button
          label="Continue with Google"
          variant="secondary"
          loading={busy === 'google'}
          disabled={busy !== null}
          onPress={() =>
            void run('google', async () => {
              await signInWithGoogle();
              await onSignedIn();
            })
          }
        />
      ) : null}
      {apple ? (
        <Button
          label="Continue with Apple"
          variant="secondary"
          loading={busy === 'apple'}
          disabled={busy !== null}
          onPress={() =>
            void run('apple', async () => {
              await signInWithApple();
              await onSignedIn();
            })
          }
        />
      ) : null}
      <Text variant="caption" color={colors.textSecondary} center>
        or use your email
      </Text>
      {codeSent ? (
        <View style={styles.gap}>
          <Banner
            tone="info"
            message={`We sent a code to ${email.trim()}. It can take a minute to arrive.`}
          />
          <TextField
            label="Code from the email"
            value={code}
            onChangeText={setCode}
            keyboardType="number-pad"
            maxLength={8}
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            error={fieldError}
          />
          <Button
            label="Check code"
            onPress={verify}
            loading={busy === 'email'}
            disabled={busy !== null}
          />
          <Button
            label="Use a different email"
            variant="ghost"
            onPress={() => {
              setCodeSent(false);
              setFieldError(null);
              setError(null);
            }}
            disabled={busy !== null}
          />
        </View>
      ) : (
        <View style={styles.gap}>
          <TextField
            label="Your email address"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            error={fieldError}
            hint="Grown-ups only. We never ask for a child's email."
          />
          <Button
            label="Email me a code"
            onPress={sendCode}
            loading={busy === 'email'}
            disabled={busy !== null}
          />
        </View>
      )}
      {error ? <Banner message={error} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({ gap: { gap: spacing.md } });
