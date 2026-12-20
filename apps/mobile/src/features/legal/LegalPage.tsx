import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { Banner, Button, Screen, Text } from '@/components/ui';
import { spacing } from '@/theme/tokens';
import { LEGAL_REVIEW_NOTICE, type LegalDocument } from './documents';

/** Shows a drafted legal document with a "needs legal review" notice. */
export function LegalPage({ doc }: { doc: LegalDocument }) {
  const router = useRouter();
  return (
    <Screen footer={<Button label="Back" variant="secondary" onPress={() => router.back()} />}>
      <Text variant="title" accessibilityRole="header">
        {doc.title}
      </Text>
      <Banner tone="info" message={LEGAL_REVIEW_NOTICE} />
      <Text variant="caption">Last updated: {doc.updated}</Text>
      {doc.sections.map((s) => (
        <View key={s.heading} style={{ gap: spacing.xs }}>
          <Text variant="bodyStrong">{s.heading}</Text>
          {s.body.map((p) => (
            <Text key={p} variant="body">
              {p}
            </Text>
          ))}
        </View>
      ))}
    </Screen>
  );
}
