import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomBar } from '@/features/nav/BottomBar';
import { LeaderboardContent } from '@/features/leaderboard/LeaderboardScreen';
import { colors } from '@/theme/tokens';

export default function Leaderboard() {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <ScrollView
        contentContainerStyle={{ paddingTop: 8 }}
        showsVerticalScrollIndicator={false}
      >
        <LeaderboardContent />
      </ScrollView>
      <BottomBar />
    </View>
  );
}
