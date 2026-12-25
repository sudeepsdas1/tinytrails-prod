import { Illustration } from '@tinytrails/art';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { playSound } from '@/features/audio/sounds';
import { Squishy } from '@/features/level1/game/Squishy';
import { useActiveChild } from '@/features/profiles/hooks';
import { colors, fonts, radius, spacing } from '@/theme/tokens';
import { STORY_ENTRY_ART } from '@/features/ui3d/art.generated';
import { comingSoonCount, playableItems, type ShelfItem } from './staging';
import { selectStoryRecords, useStoryStore, type StoryRecord } from './store';

function Card({ entry, record, size, onOpen }: { entry: ShelfItem; record?: StoryRecord; size: number; onOpen: () => void }) {
  const done = (record?.times ?? 0) > 0;
  return (
    <View style={{ width: size }}>
      <Squishy onPress={onOpen} accessibilityLabel={entry.item.title} rounded={radius.xl} testID={`shelf-${entry.item.id}`} faceStyle={{ width: size, height: size, overflow: 'hidden' }}>
        <Image source={entry.art.cover} style={{ width: size - 6, height: size - 6 }} contentFit="cover" />
        {done ? (
          <View style={styles.star} testID={`shelf-star-${entry.item.id}`}>
            <Illustration slug="star" size={40} />
          </View>
        ) : null}
      </Squishy>
      <Text style={styles.cardTitle} numberOfLines={2}>
        {entry.item.title}
      </Text>
    </View>
  );
}

/**
 * The Stories and Rhymes shelf: big picture cards, rhymes on one shelf and stories on the next.
 * A star marks the ones already heard to the end. Items still waiting for their pictures are not
 * shown; a soft card says more are coming.
 */
export function StoryShelf() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { active } = useActiveChild();
  const records = useStoryStore(selectStoryRecords(active?.id));
  const items = playableItems();
  const soon = comingSoonCount();
  const size = Math.min(200, (width - spacing.lg * 3) / 2);
  const open = (id: string) => {
    playSound('pop');
    router.push(`/stories/${id}`);
  };
  const shelf = (kind: 'rhyme' | 'story', label: string, icon: string) => {
    const mine = items.filter((e) => e.item.kind === kind);
    if (mine.length === 0) return null;
    return (
      <View style={styles.shelf}>
        <View style={styles.shelfHead}>
          <Illustration slug={icon} size={36} />
          <Text style={styles.shelfLabel}>{label}</Text>
        </View>
        <View style={styles.grid}>
          {mine.map((e) => (
            <Card key={e.item.id} entry={e} record={records[e.item.id]} size={size} onOpen={() => open(e.item.id)} />
          ))}
        </View>
        <View style={styles.plank} />
      </View>
    );
  };
  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <Squishy onPress={() => router.back()} accessibilityLabel="Back to the trail" rounded={32} face="#FFF6E5" lip="#E8C79A" testID="shelf-back" faceStyle={{ width: 64, height: 64 }}>
          <Illustration slug="back" size={46} />
        </Squishy>
        <View style={styles.titleRow}>
          <Image source={STORY_ENTRY_ART} style={{ width: 60, height: 60 }} contentFit="contain" />
          <Text style={styles.title}>Stories and Rhymes</Text>
        </View>
        <View style={{ width: 64 }} />
      </View>
      <ScrollView contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + spacing.xxl }]}>
        {shelf('rhyme', 'Rhymes', 'music_note')}
        {shelf('story', 'Stories', 'book')}
        {soon > 0 ? (
          <View style={styles.soon} accessibilityLabel={`${soon} more coming soon`}>
            <Illustration slug="book" size={44} />
            <Text style={styles.soonText}>More stories and rhymes are on their way.</Text>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#EAF6FF' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  titleRow: { flex: 1, alignItems: 'center' },
  title: { fontFamily: fonts.extrabold, fontSize: 22, lineHeight: 28, color: colors.text, textAlign: 'center' },
  scroll: { paddingHorizontal: spacing.lg, gap: spacing.xl, paddingTop: spacing.md },
  shelf: { gap: spacing.md },
  shelfHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  shelfLabel: { fontFamily: fonts.extrabold, fontSize: 22, color: colors.text },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
  plank: { height: 14, borderRadius: 7, backgroundColor: '#E3A65F', borderBottomWidth: 5, borderBottomColor: '#C98545' },
  cardTitle: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 21, color: colors.text, textAlign: 'center', marginTop: spacing.xs },
  star: { position: 'absolute', top: 6, right: 6 },
  soon: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg, borderRadius: radius.xl, backgroundColor: 'rgba(255,255,255,0.7)' },
  soonText: { flex: 1, fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22, color: colors.textSecondary },
});
