import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomBar } from '@/features/nav/BottomBar';
import { MemoriesRoom } from '@/features/memories/MemoriesScreen';

export default function Memories() {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: '#F8C292', paddingTop: insets.top }}>
      <MemoriesRoom />
      <BottomBar />
    </View>
  );
}
