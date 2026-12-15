import { useRouter } from 'expo-router';
import { Button, Screen, Text } from '@/components/ui';
import { AuthPanel } from '@/features/auth/AuthPanel';
import { colors } from '@/theme/tokens';

export default function SignIn() {
  const router = useRouter();
  return (
    <Screen footer={<Button label="Back" variant="ghost" onPress={() => router.back()} />}>
      <Text variant="title" accessibilityRole="header">
        Welcome back
      </Text>
      <Text variant="body" color={colors.textSecondary}>
        Sign in to pick up where you left off.
      </Text>
      <AuthPanel onSignedIn={() => router.replace('/')} />
    </Screen>
  );
}
