import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/ui';
import { BottomBar } from '@/features/nav/BottomBar';
import { GrownUpsButton } from '@/features/nav/GrownUpsButton';
import { colors, spacing } from '@/theme/tokens';

/** Placeholder until Task 12. */
export default function Leaderboard() {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <GrownUpsButton />
      <View
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl }}
      >
        <Text variant="title" center>
          Leaderboard
        </Text>
        <Text variant="body" color={colors.textSecondary} center>
          Friends on the trail will show up here.
        </Text>
      </View>
      <BottomBar />
    </View>
  );
}
