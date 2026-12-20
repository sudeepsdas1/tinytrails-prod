import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button, Chip, Text } from '@/components/ui';
import { OnboardingShell } from '@/features/onboarding/OnboardingShell';
import { type ParentRole, useOnboarding } from '@/features/onboarding/store';
import { speak } from '@/features/voice/speak';
import { colors, spacing } from '@/theme/tokens';

// Stored with the existing database values: mum, dad, caregiver.
const ROLES: { value: ParentRole; label: string }[] = [
  { value: 'mum', label: 'Mother' },
  { value: 'dad', label: 'Father' },
  { value: 'caregiver', label: 'Guardian' },
];

export default function AboutYou() {
  const router = useRouter();
  const { draft, update } = useOnboarding();
  const name = draft.childName.trim() || 'little one';

  const hear = () =>
    speak(
      `Hello ${name}! I'm so happy to play with you. Let's go on an adventure!`,
      draft.voiceAccent,
      draft.voiceSpeed,
      name,
    );

  return (
    <OnboardingShell
      step={2}
      title="About you and the voice"
      onNext={() => router.push('/habit')}
      nextDisabled={!ROLES.some((r) => r.value === draft.role)}
    >
      <View style={styles.gap}>
        <Text variant="bodyStrong">I am {name}&apos;s…</Text>
        <View style={styles.wrap} accessibilityRole="radiogroup">
          {ROLES.map((r) => (
            <Chip
              key={r.value}
              label={r.label}
              selected={draft.role === r.value}
              onPress={() => update({ role: r.value })}
            />
          ))}
        </View>
      </View>
      <View style={styles.gap}>
        <Text variant="bodyStrong">Voice speed</Text>
        <View style={styles.wrap} accessibilityRole="radiogroup">
          <Chip
            label="Gentle"
            selected={draft.voiceSpeed === 'gentle'}
            onPress={() => update({ voiceSpeed: 'gentle' })}
          />
          <Chip
            label="Normal"
            selected={draft.voiceSpeed === 'normal'}
            onPress={() => update({ voiceSpeed: 'normal' })}
          />
        </View>
      </View>
      <Button label="Hear the voice" variant="secondary" onPress={hear} />
      <Text variant="caption" color={colors.textSecondary}>
        Every line is spoken in one friendly recorded voice. You can change the speed later in the
        grown-ups area.
      </Text>
    </OnboardingShell>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.sm },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
