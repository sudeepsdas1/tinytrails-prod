import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button, Card, Chip, Text } from '@/components/ui';
import { OnboardingShell } from '@/features/onboarding/OnboardingShell';
import { useOnboarding } from '@/features/onboarding/store';
import { formatTime, shiftTime } from '@/features/onboarding/validation';
import { colors, spacing } from '@/theme/tokens';

const PRESETS = ['08:00', '12:30', '17:00', '18:30', '19:30'];

export default function Habit() {
  const router = useRouter();
  const { draft, update } = useOnboarding();
  return (
    <OnboardingShell
      step={4}
      title="Make it a happy habit"
      subtitle="Little ones love routines. Pick a daily time for a gentle reminder."
      onNext={() => router.push('/promise')}
    >
      <View style={styles.wrap} accessibilityRole="radiogroup">
        <Chip
          label="Remind me"
          selected={draft.reminderEnabled}
          onPress={() => update({ reminderEnabled: true })}
        />
        <Chip
          label="No reminder"
          selected={!draft.reminderEnabled}
          onPress={() => update({ reminderEnabled: false })}
        />
      </View>
      {draft.reminderEnabled ? (
        <>
          <Card tone="peach" style={styles.timeCard}>
            <Button
              label="−15 min"
              variant="secondary"
              onPress={() => update({ reminderTime: shiftTime(draft.reminderTime, -15) })}
            />
            <Text variant="display" center accessibilityLiveRegion="polite">
              {formatTime(draft.reminderTime)}
            </Text>
            <Button
              label="+15 min"
              variant="secondary"
              onPress={() => update({ reminderTime: shiftTime(draft.reminderTime, 15) })}
            />
          </Card>
          <View style={styles.wrap}>
            {PRESETS.map((t) => (
              <Chip
                key={t}
                label={formatTime(t)}
                selected={draft.reminderTime === t}
                onPress={() => update({ reminderTime: t })}
              />
            ))}
          </View>
        </>
      ) : null}
      <Text variant="caption" color={colors.textSecondary}>
        Finish one chapter a day to grow your streak. Miss a day? No stress, just start again.
      </Text>
    </OnboardingShell>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  timeCard: { gap: spacing.md },
});
