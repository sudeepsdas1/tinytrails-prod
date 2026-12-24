import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Screen } from '@/components/ui';
import { giftForDay } from '@/features/gifts/gifts';
import { Unboxing } from '@/features/gifts/Unboxing';
import { useVoice } from '@/features/voice/useVoice';
import { isDevMenuEnabled } from '@/lib/env';

/** Test builds only: plays the gift unboxing on demand (nothing is saved). */
export default function GiftPreview() {
  const router = useRouter();
  const { say } = useVoice();
  const { day } = useLocalSearchParams<{ day: string }>();
  const gift = giftForDay(Number(day));
  if (!isDevMenuEnabled || !gift) return <Redirect href="/grownups" />;
  return (
    <Screen scroll={false}>
      <View style={styles.centre}>
        <Unboxing
          gift={gift}
          say={say}
          doneLabel="Back"
          onOpened={() => undefined}
          onDone={() => router.back()}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({ centre: { flex: 1, justifyContent: 'center' } });
