import { StyleSheet, Text, View } from 'react-native';

/** Neutral stand-in for an illustration that has not been drawn yet. Never an emoji. */
export function Placeholder({ size = 120, label }: { size?: number; label?: string }) {
  return (
    <View
      style={[styles.box, { width: size, height: size, borderRadius: size * 0.18 }]}
      accessibilityLabel={label}
    >
      {label ? (
        <Text style={[styles.label, { fontSize: Math.max(12, size * 0.14) }]} numberOfLines={3}>
          {label}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF8E7',
    borderWidth: 3,
    borderColor: '#2B2D42',
    borderStyle: 'dashed',
    padding: 8,
  },
  label: { color: '#2B2D42', fontWeight: '700', textAlign: 'center' },
});
