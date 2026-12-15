import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Illustration } from '@tinytrails/art';
import { Button, Screen, Text } from '@/components/ui';
import { colors, radius, spacing } from '@/theme/tokens';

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
      <Text variant="heading" color={colors.textSecondary} center>
        Tiny Trails
      </Text>
      <View style={styles.hero}>
        {(['lion', 'bunny', 'panda', 'fox'] as const).map((b) => (
          <Illustration key={b} slug={`buddy_${b}`} size={76} />
        ))}
      </View>
      <Text variant="display" center accessibilityRole="header">
        One playground to learn and grow, together
      </Text>
      <Text variant="body" color={colors.textSecondary} center>
        Every day, your little one takes a new step on the trail: a short chapter of games, songs,
        stories and real-world play, made for ages 2 to 4.
      </Text>
      <View style={styles.pills}>
        {['No ads, ever', 'Short daily chapters', 'Made to share with you'].map((t) => (
          <View key={t} style={styles.pill}>
            <Text variant="caption">{t}</Text>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.lg,
  },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center' },
  pill: {
    backgroundColor: colors.peach,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
});
