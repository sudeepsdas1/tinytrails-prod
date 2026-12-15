import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui';
import { colors, radius, spacing } from '@/theme/tokens';

/** Caption for the grown-up: what is being said or asked, shown small at the edge of a child screen. */
export function ParentStrip({ text }: { text: string }) {
  if (!text) return null;
  return (
    <View style={styles.strip} accessibilityLabel={`For the grown-up: ${text}`}>
      <Text variant="caption" color={colors.textSecondary}>
        For the grown-up: {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    backgroundColor: colors.peach,
    borderRadius: radius.md,
    padding: spacing.md,
  },
});
