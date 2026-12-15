import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Banner, Button, Screen, StepDots, Text } from '@/components/ui';
import { colors, spacing } from '@/theme/tokens';

export const ONBOARDING_STEPS = 6;

export interface OnboardingShellProps {
  step: number;
  title: string;
  subtitle?: string;
  children: ReactNode;
  onNext: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  loading?: boolean;
  error?: string | null;
  hero?: ReactNode;
  showBack?: boolean;
}

export function OnboardingShell({
  step,
  title,
  subtitle,
  children,
  onNext,
  nextLabel = 'Continue',
  nextDisabled,
  loading,
  error,
  hero,
  showBack = true,
}: OnboardingShellProps) {
  const router = useRouter();
  return (
    <Screen
      footer={
        <>
          {error ? <Banner message={error} /> : null}
          <Button label={nextLabel} onPress={onNext} disabled={nextDisabled} loading={loading} />
          {showBack && step > 0 ? (
            <Button label="Back" variant="ghost" onPress={() => router.back()} disabled={loading} />
          ) : null}
        </>
      }
    >
      <StepDots total={ONBOARDING_STEPS} current={step} />
      {hero ? <View style={styles.hero}>{hero}</View> : null}
      <Text variant="title" accessibilityRole="header">
        {title}
      </Text>
      {subtitle ? (
        <Text variant="body" color={colors.textSecondary}>
          {subtitle}
        </Text>
      ) : null}
      {children}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', paddingVertical: spacing.sm },
});
