import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomBar } from '@/features/nav/BottomBar';
import { GrownUpsButton } from '@/features/nav/GrownUpsButton';
import { LeaderboardContent } from '@/features/leaderboard/LeaderboardScreen';
import { colors, touch } from '@/theme/tokens';

export default function Leaderboard() {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <GrownUpsButton />
      <ScrollView
        contentContainerStyle={{ paddingTop: touch.parent + 8 }}
        showsVerticalScrollIndicator={false}
      >
        <LeaderboardContent />
      </ScrollView>
      <BottomBar />
    </View>
  );
}
