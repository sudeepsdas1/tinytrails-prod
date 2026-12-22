import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomBar } from '@/features/nav/BottomBar';
import { MemoriesContent } from '@/features/memories/MemoriesScreen';
import { colors } from '@/theme/tokens';

export default function Memories() {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <ScrollView
        contentContainerStyle={{ paddingTop: 8 }}
        showsVerticalScrollIndicator={false}
      >
        <MemoriesContent />
      </ScrollView>
      <BottomBar />
    </View>
  );
}
