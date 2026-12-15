import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Illustration } from '@tinytrails/art';
import { Card, Text } from '@/components/ui';
import { OnboardingShell } from '@/features/onboarding/OnboardingShell';
import { colors, spacing } from '@/theme/tokens';

const FEATURES = [
  {
    slug: 'clock',
    tone: 'peach',
    title: 'A short chapter each day',
    text: 'About 15 to 20 minutes. A new week of chapters opens every 7 days.',
  },
  {
    slug: 'hands_clap',
    tone: 'sky',
    title: 'Learning by doing',
    text: 'Tap, sort, sing, move and paint. Your child is always doing, never just watching.',
  },
  {
    slug: 'parent',
    tone: 'mint',
    title: 'Together time',
    text: 'Most chapters include a moment for the two of you, away from the screen.',
  },
  {
    slug: 'star',
    tone: 'lavender',
    title: 'Everything a toddler explores',
    text: 'Words, colours, shapes, counting, feelings, habits and the world around them.',
  },
] as const;

export default function How() {
  const router = useRouter();
  return (
    <OnboardingShell
      step={0}
      title="Built for how little ones learn"
      onNext={() => router.push('/child')}
      showBack
    >
      <View style={styles.list}>
        {FEATURES.map((f) => (
          <Card key={f.title} tone={f.tone} style={styles.row}>
            <Illustration slug={f.slug} size={64} />
            <View style={styles.text}>
              <Text variant="bodyStrong">{f.title}</Text>
              <Text variant="caption" color={colors.textSecondary}>
                {f.text}
              </Text>
            </View>
          </Card>
        ))}
      </View>
    </OnboardingShell>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  text: { flex: 1, gap: spacing.xxs },
});
