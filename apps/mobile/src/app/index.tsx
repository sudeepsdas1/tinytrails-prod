import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { Button, Screen, Text } from '@/components/ui';
import { useSession } from '@/features/auth/session';
import { useChildren } from '@/features/profiles/hooks';
import { friendlyError } from '@/lib/supabase';
import { isSupabaseConfigured } from '@/lib/env';
import { colors } from '@/theme/tokens';

/** Decides where to send the user: setup, sign-in, or the home screen. */
export default function Entry() {
  const status = useSession((s) => s.status);
  const children = useChildren();

  if (!isSupabaseConfigured) {
    return (
      <Screen>
        <Text variant="title">Not connected yet</Text>
        <Text variant="body" color={colors.textSecondary}>
          This build is missing its server settings (apps/mobile/.env). See docs/ENV_SETUP.md.
        </Text>
      </Screen>
    );
  }
  if (status === 'signedOut') return <Redirect href="/welcome" />;
  if (children.isError) {
    return (
      <Screen>
        <Text variant="title">We could not load your profile</Text>
        <Text variant="body" color={colors.textSecondary}>
          {friendlyError(children.error)}
        </Text>
        <Button label="Try again" onPress={() => void children.refetch()} />
      </Screen>
    );
  }
  if (children.isPending) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }
  return <Redirect href={children.data.length > 0 ? '/home' : '/child'} />;
}
