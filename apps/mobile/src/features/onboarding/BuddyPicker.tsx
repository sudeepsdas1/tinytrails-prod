import { Pressable, StyleSheet, View } from 'react-native';
import { Illustration } from '@tinytrails/art';
import { colors, radius, spacing } from '@/theme/tokens';
import { BUDDIES, type Buddy } from './store';

export function BuddyPicker({ value, onChange }: { value: Buddy; onChange: (b: Buddy) => void }) {
  return (
    <View style={styles.grid} accessibilityRole="radiogroup">
      {BUDDIES.map((buddy) => {
        const selected = buddy === value;
        return (
          <Pressable
            key={buddy}
            accessibilityRole="radio"
            accessibilityLabel={`${buddy} buddy`}
            accessibilityState={{ selected }}
            onPress={() => onChange(buddy)}
            style={[styles.cell, selected ? styles.selected : styles.unselected]}
          >
            <Illustration slug={`buddy_${buddy}`} size={64} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'center' },
  cell: {
    width: 80,
    height: 80,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
  },
  selected: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  unselected: { borderColor: colors.border, backgroundColor: colors.surface },
});
