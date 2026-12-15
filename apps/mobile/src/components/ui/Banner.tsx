import { StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '@/theme/tokens';
import { Text } from './Text';

export function Banner({ message, tone = 'error' }: { message: string; tone?: 'error' | 'info' }) {
  return (
    <View
      accessibilityRole="alert"
      style={[styles.box, tone === 'error' ? styles.error : styles.info]}
    >
      <Text variant="caption" color={tone === 'error' ? colors.error : colors.text}>
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: radius.md, padding: spacing.md },
  error: { backgroundColor: colors.errorBackground },
  info: { backgroundColor: colors.peach },
});
