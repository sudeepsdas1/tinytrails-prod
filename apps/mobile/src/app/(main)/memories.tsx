import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/ui';
import { BottomBar } from '@/features/nav/BottomBar';
import { GrownUpsButton } from '@/features/nav/GrownUpsButton';
import { colors, spacing } from '@/theme/tokens';

/** Placeholder until Task 11 (treehouse, month toys, trophies). */
export default function Memories() {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <GrownUpsButton />
      <View
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl }}
      >
        <Text variant="title" center>
          Memories
        </Text>
        <Text variant="body" color={colors.textSecondary} center>
          Your toys and trophies will live here.
        </Text>
      </View>
      <BottomBar />
    </View>
  );
}
