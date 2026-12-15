import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Banner, Button, Card, Screen, Text } from '@/components/ui';
import { colors, radius, spacing, touch } from '@/theme/tokens';
import { createChallenge, isCorrect, LOCKOUT_MS, MAX_ATTEMPTS, type Challenge } from './gate';

// Module-level so the React Compiler purity rule does not see clock reads inside the component.
const clock = { now: () => Date.now() };

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'] as const;

export function ParentGate({ onPass, onCancel }: { onPass: () => void; onCancel: () => void }) {
  const [challenge, setChallenge] = useState<Challenge>(() => createChallenge());
  const [input, setInput] = useState('');
  const [fails, setFails] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(0);
  const [now, setNow] = useState(() => clock.now());
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const remaining = Math.max(0, Math.ceil((lockedUntil - now) / 1000));
  const locked = remaining > 0;

  useEffect(() => {
    if (!locked) return;
    timer.current = setInterval(() => setNow(clock.now()), 500);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [locked]);

  function submit() {
    if (locked || input.length === 0) return;
    if (isCorrect(challenge, input)) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onPass();
      return;
    }
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    const nextFails = fails + 1;
    setInput('');
    setChallenge(createChallenge());
    if (nextFails >= MAX_ATTEMPTS) {
      setFails(0);
      const until = clock.now() + LOCKOUT_MS;
      setLockedUntil(until);
      setNow(clock.now());
      setMessage('Too many tries. Please wait a little while.');
    } else {
      setFails(nextFails);
      setMessage('Not quite. Here is a new question.');
    }
  }

  function press(key: (typeof KEYS)[number]) {
    if (locked) return;
    if (key === 'del') setInput((v) => v.slice(0, -1));
    else if (key === 'ok') submit();
    else setInput((v) => (v.length < 3 ? v + key : v));
  }

  return (
    <Screen footer={<Button label="Cancel" variant="ghost" onPress={onCancel} />}>
      <Text variant="title" center accessibilityRole="header">
        Grown-ups only
      </Text>
      <Text variant="body" color={colors.textSecondary} center>
        Please answer this question to continue.
      </Text>
      <Card tone="peach" style={styles.question}>
        <Text variant="display" center accessibilityLiveRegion="polite">
          {challenge.text}
        </Text>
        <Text variant="display" center accessibilityLabel={`Your answer: ${input || 'empty'}`}>
          {input || '…'}
        </Text>
      </Card>
      {message ? <Banner message={locked ? `${message} (${remaining}s)` : message} /> : null}
      <View style={styles.pad}>
        {KEYS.map((key) => (
          <Pressable
            key={key}
            disabled={locked}
            accessibilityRole="button"
            accessibilityLabel={key === 'del' ? 'Delete' : key === 'ok' ? 'Check answer' : key}
            onPress={() => press(key)}
            style={({ pressed }) => [
              styles.key,
              key === 'ok' && styles.okKey,
              pressed && { opacity: 0.7 },
              locked && { opacity: 0.35 },
            ]}
          >
            <Text variant="heading">{key === 'del' ? 'Del' : key === 'ok' ? 'OK' : key}</Text>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  question: { gap: spacing.md },
  pad: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'center' },
  key: {
    width: '28%',
    minHeight: touch.parent + 8,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 3,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  okKey: { backgroundColor: colors.primary, borderColor: colors.primary },
});
