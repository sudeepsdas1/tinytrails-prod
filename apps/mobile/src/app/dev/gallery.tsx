import { Stack } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ART_SOURCES, ConceptCard, Illustration, Placeholder } from '@tinytrails/art';

/** Dev-only: shows every illustration in normal and silhouette mode. */
export default function GalleryScreen() {
  const [silhouette, setSilhouette] = useState(false);
  const groups = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const [slug, { category }] of Object.entries(ART_SOURCES)) {
      map.set(category, [...(map.get(category) ?? []), slug]);
    }
    return [...map.entries()];
  }, []);

  if (!__DEV__) return null;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ headerShown: true, title: 'Art gallery' }} />
      <Pressable
        style={styles.toggle}
        onPress={() => setSilhouette((s) => !s)}
        accessibilityRole="button"
      >
        <Text style={styles.toggleText}>{silhouette ? 'Show colour' : 'Show silhouette'}</Text>
      </Pressable>
      {groups.map(([category, slugs]) => (
        <View key={category}>
          <Text style={styles.heading}>
            {category} ({slugs.length})
          </Text>
          <View style={styles.grid}>
            {slugs.map((slug) => (
              <View key={slug} style={styles.cell}>
                <Illustration slug={slug} size={104} silhouette={silhouette} />
                <Text style={styles.caption} numberOfLines={1}>
                  {slug}
                </Text>
              </View>
            ))}
          </View>
        </View>
      ))}
      <Text style={styles.heading}>Fallbacks</Text>
      <View style={styles.grid}>
        <View style={styles.cell}>
          <Placeholder size={104} label="not drawn yet" />
          <Text style={styles.caption}>placeholder</Text>
        </View>
        <View style={styles.cell}>
          <ConceptCard label="Counting to 5 review" size={104} />
          <Text style={styles.caption}>concept card</Text>
        </View>
        <View style={styles.cell}>
          <ConceptCard label="3" size={104} />
          <Text style={styles.caption}>concept card</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFBF5' },
  content: { padding: 16, paddingBottom: 48 },
  toggle: {
    alignSelf: 'flex-start',
    backgroundColor: '#FF9F43',
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 14,
    minHeight: 48,
  },
  toggleText: { color: '#34313A', fontWeight: '800', fontSize: 16 },
  heading: {
    fontSize: 20,
    fontWeight: '800',
    color: '#34313A',
    marginTop: 24,
    marginBottom: 8,
    textTransform: 'capitalize',
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  cell: { width: 112, alignItems: 'center' },
  caption: { fontSize: 12, color: '#77717A', marginTop: 4 },
});
