import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui';
import { colors, radius, spacing, touch } from '@/theme/tokens';

/** Big numeral buttons for "how many?". Numerals are text, never emoji. */
export function NumberPad({
  options,
  chosen,
  onPick,
}: {
  options: number[];
  chosen?: number | null;
  onPick: (n: number) => void;
}) {
  return (
    <View style={styles.row} accessibilityRole="radiogroup">
      {options.map((n) => (
        <Pressable
          key={n}
          accessibilityRole="radio"
          accessibilityLabel={String(n)}
          accessibilityState={{ selected: chosen === n }}
          onPress={() => onPick(n)}
          style={[styles.btn, chosen === n && styles.on]}
        >
          <Text variant="display">{n}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'center' },
  btn: {
    minWidth: touch.child + 16,
    height: touch.child + 16,
    borderRadius: radius.lg,
    borderWidth: 4,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  on: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
});
