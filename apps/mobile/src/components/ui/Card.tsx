import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { colors, radius, shadows, spacing } from '@/theme/tokens';

export interface CardProps extends ViewProps {
  tone?: 'plain' | 'peach' | 'sky' | 'mint' | 'lavender';
  style?: StyleProp<ViewStyle>;
}

const tones = {
  plain: colors.surface,
  peach: colors.peach,
  sky: '#E4F5FD',
  mint: '#E3F7EF',
  lavender: '#F0EBFC',
} as const;

export function Card({ tone = 'plain', style, ...rest }: CardProps) {
  return <View {...rest} style={[styles.card, { backgroundColor: tones[tone] }, style]} />;
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, padding: spacing.lg, ...shadows.card },
});
