import { StyleSheet, Text, View } from 'react-native';

/**
 * Stand-in for "concept" content items (lesson titles such as "Counting to 5 review") that
 * cannot be drawn as a single picture. Shows the label large on a soft card.
 */
export function ConceptCard({
  label,
  size = 160,
  accent = '#FF9F1C',
}: {
  label: string;
  size?: number;
  accent?: string;
}) {
  const short = label.length <= 3;
  return (
    <View
      style={[
        styles.card,
        { width: size, height: size, borderRadius: size * 0.16, borderColor: accent },
      ]}
      accessibilityLabel={label}
    >
      <Text
        style={[styles.text, { fontSize: short ? size * 0.5 : Math.max(14, size * 0.13) }]}
        numberOfLines={short ? 1 : 4}
        adjustsFontSizeToFit
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFBF5',
    borderWidth: 6,
    padding: 12,
  },
  text: { color: '#2B2D42', fontWeight: '800', textAlign: 'center' },
});
