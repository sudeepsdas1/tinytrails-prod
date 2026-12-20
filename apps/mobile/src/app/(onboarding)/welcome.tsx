import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Illustration } from '@tinytrails/art';
import { Button, Screen, Text } from '@/components/ui';
import { TAGLINE } from '@/features/onboarding/brand';
import { colors, radius, spacing } from '@/theme/tokens';

/** First screen: the logo, the name, one line about the app, and two buttons. */
export default function Welcome() {
  const router = useRouter();
  return (
    <Screen
      footer={
        <>
          <Button label="Get started" onPress={() => router.push('/how')} />
          <Button
            label="I already have an account"
            variant="ghost"
            onPress={() => router.push('/sign-in')}
          />
        </>
      }
    >
      <View style={styles.center}>
        <View style={styles.logo} accessibilityLabel="Tiny Trails logo" accessible>
          <Illustration slug="buddy_fox" size={132} />
        </View>
        <Text variant="display" center accessibilityRole="header">
          Tiny Trails
        </Text>
        <Text variant="title" color={colors.textSecondary} center>
          {TAGLINE}
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg },
  logo: {
    width: 188,
    height: 188,
    borderRadius: radius.pill,
    backgroundColor: colors.peach,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
