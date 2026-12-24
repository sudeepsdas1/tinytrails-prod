import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GiftViewer } from '@/features/gifts/GiftViewer';
import { giftForDay } from '@/features/gifts/gifts';
import { useGiftStore } from '@/features/gifts/store';
import { Unboxing } from '@/features/gifts/Unboxing';
import { useActiveChild } from '@/features/profiles/hooks';
import { useVoice } from '@/features/voice/useVoice';

/**
 * A gift from the Memories shelf, on its own screen so the shelf stops drawing behind it:
 * `?open=1` unwraps a won gift still in its box; otherwise the gift is shown up close in 3D.
 */
export default function GiftRoute() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { active } = useActiveChild();
  const { say } = useVoice();
  const { day, open } = useLocalSearchParams<{ day: string; open?: string }>();
  const gift = giftForDay(Number(day));
  if (!active || !gift) return <Redirect href="/memories" />;
  const back = () => (router.canGoBack() ? router.back() : router.replace('/memories'));
  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      {open === '1' ? (
        <View style={styles.centre}>
          <Unboxing
            gift={gift}
            say={say}
            doneLabel="Back to my shelf"
            onOpened={() => useGiftStore.getState().open(active.id, gift.day)}
            onDone={back}
          />
        </View>
      ) : (
        <GiftViewer gift={gift} onClose={back} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFF6E3' },
  centre: { flex: 1, justifyContent: 'center' },
});
