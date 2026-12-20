import { Illustration } from '@tinytrails/art';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/ui';
import { colors, radius, spacing, touch } from '@/theme/tokens';

/** Small button in the top-right corner. The parental gate opens before anything is shown. */
export function GrownUpsButton() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="For grown-ups"
      onPress={() => router.push('/grownups')}
      style={[styles.button, { top: insets.top + spacing.sm }]}
    >
      <Illustration slug="parent" size={24} />
      <Text variant="caption">For grown-ups</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    right: spacing.md,
    zIndex: 10,
    minHeight: touch.parent,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
  },
});
