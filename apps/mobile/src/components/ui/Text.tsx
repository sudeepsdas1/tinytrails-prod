import { Text as RNText, type TextProps as RNTextProps } from 'react-native';
import { colors, type TextVariant, typography } from '@/theme/tokens';

export interface TextProps extends RNTextProps {
  variant?: TextVariant;
  color?: string;
  center?: boolean;
}

export function Text({ variant = 'body', color = colors.text, center, style, ...rest }: TextProps) {
  return (
    <RNText
      {...rest}
      style={[typography[variant], { color }, center ? { textAlign: 'center' } : null, style]}
    />
  );
}
