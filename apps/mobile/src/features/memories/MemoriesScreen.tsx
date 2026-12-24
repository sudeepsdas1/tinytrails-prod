import { Image } from 'expo-image';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, FlatList, ImageBackground, Modal, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Text } from '@/components/ui';
import { playSound, warmSounds } from '@/features/audio/sounds';
import { BOX_ART, GIFT_ART, ROOM_ART, TROPHY_ART } from '@/features/gifts/art.generated';
import { GiftViewer } from '@/features/gifts/GiftViewer';
import { GIFT_LINES, GIFTS, giftSound, isGoldenGiftDay, type Gift } from '@/features/gifts/gifts';
import { useGiftMotion } from '@/features/gifts/motion';
import { selectOpened, useGiftStore } from '@/features/gifts/store';
import { Unboxing } from '@/features/gifts/Unboxing';
import { selectDays, useLevel1Progress } from '@/features/level1/progress';
import { useActiveChild } from '@/features/profiles/hooks';
import { dayKey, selectChildProgress, useProgressStore } from '@/features/progress/store';
import { computeStreak } from '@/features/progress/streak';
import { ToffeeArt } from '@/features/rewards/ToffeeArt';
import { useVoice } from '@/features/voice/useVoice';
import { clock } from '@/lib/clock';
import { spacing } from '@/theme/tokens';
import { TROPHIES, type Trophy, type TrophyStats } from './trophies';

const PER_SHELF = 3;
const SPOT = 92;
const SPOT_H = 128;
const SHELF_H = 44;
const ROW_H = SPOT_H + SHELF_H;
const TROPHY = 72;
const TROPHY_H = 104;
const INK = '#5A3A1E';

/** Where a gift is: still to win, won but in its box, or opened and on the shelf. */
type Status = 'soon' | 'next' | 'boxed' | 'open';

interface Spot {
  gift: Gift;
  status: Status;
}

/**
 * The Memories room: a cozy treehouse room with wooden shelves for the 36 gifts (one every 10
 * finished days), the trophies, and the toffees collected so far. Gifts still to win glow softly
 * with their day; a won gift waits in its box until the child opens it.
 */
export function MemoriesRoom() {
  const { active } = useActiveChild();
  const { say } = useVoice();
  const { width } = useWindowDimensions();
  const progress = useProgressStore(selectChildProgress(active?.id));
  const level1 = useLevel1Progress(selectDays(active?.id));
  const opened = useGiftStore(selectOpened(active?.id));
  const [viewing, setViewing] = useState<Gift | null>(null);
  const [unboxing, setUnboxing] = useState<Gift | null>(null);

  useEffect(() => {
    const id = setTimeout(() => warmSounds(['pop', 'boop', 'squeeze', 'ball', 'car_horn']), 800);
    return () => clearTimeout(id);
  }, []);

  const isDone = useCallback((day: number) => Boolean(progress.days[dayKey(1, day)]), [progress.days]);

  const spots: Spot[] = useMemo(() => {
    const next = GIFTS.find((g) => !isDone(g.day))?.day;
    return GIFTS.map((gift): Spot => {
      if (isDone(gift.day)) return { gift, status: opened.includes(gift.day) ? 'open' : 'boxed' };
      return { gift, status: gift.day === next ? 'next' : 'soon' };
    });
  }, [isDone, opened]);

  const rows = useMemo(() => {
    const out: Spot[][] = [];
    for (let i = 0; i < spots.length; i += PER_SHELF) out.push(spots.slice(i, i + PER_SHELF));
    return out;
  }, [spots]);

  const stats: TrophyStats = useMemo(() => {
    const days = Object.values(progress.days).filter((d) => d.level === 1);
    return {
      isDone,
      daysDone: days.length,
      longestStreak: computeStreak(
        days.map((d) => d.completedOn),
        clock.today(),
      ).longest,
      storyStar: false,
      rhymeStar: false,
    };
  }, [progress.days, isDone]);

  const toffees = useMemo(
    () => Object.values(level1).reduce((n, d) => n + d.toffees + (d.golden ? 1 : 0), 0),
    [level1],
  );
  const won = spots.filter((s) => s.status === 'open' || s.status === 'boxed').length;

  const onSpot = useCallback(
    (s: Spot) => {
      if (s.status === 'boxed') setUnboxing(s.gift);
      else if (s.status === 'open') setViewing(s.gift);
      else say(GIFT_LINES.later);
    },
    [say],
  );

  const header = (
    <Header
      width={width}
      toffees={toffees}
      won={won}
      trophies={TROPHIES.map((t) => ({ trophy: t, earned: t.earned(stats) }))}
      onTrophy={(t, earned) => {
        playSound(earned ? 'chime' : 'boop');
        say(earned ? t.line : GIFT_LINES.later);
      }}
    />
  );

  return (
    <ImageBackground source={ROOM_ART.wall} resizeMode="repeat" style={styles.root} imageStyle={styles.wall}>
      <FlatList
        data={rows}
        keyExtractor={(r) => String(r[0]?.gift.day)}
        renderItem={({ item }) => <ShelfRow spots={item} onSpot={onSpot} />}
        ListHeaderComponent={header}
        getItemLayout={(_d, index) => ({ length: ROW_H, offset: ROW_H * index, index })}
        initialNumToRender={4}
        maxToRenderPerBatch={3}
        windowSize={5}
        removeClippedSubviews
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
      />

      <Modal visible={viewing !== null} animationType="fade" onRequestClose={() => setViewing(null)}>
        <View style={styles.modal}>{viewing ? <GiftViewer gift={viewing} onClose={() => setViewing(null)} /> : null}</View>
      </Modal>

      <Modal visible={unboxing !== null} animationType="fade" onRequestClose={() => setUnboxing(null)}>
        <View style={[styles.modal, styles.unboxing]}>
          {unboxing && active ? (
            <Unboxing
              gift={unboxing}
              say={say}
              doneLabel="Back to my shelf"
              onOpened={() => useGiftStore.getState().open(active.id, unboxing.day)}
              onDone={() => setUnboxing(null)}
            />
          ) : null}
        </View>
      </Modal>
    </ImageBackground>
  );
}

function Header({
  width,
  toffees,
  won,
  trophies,
  onTrophy,
}: {
  width: number;
  toffees: number;
  won: number;
  trophies: { trophy: Trophy; earned: boolean }[];
  onTrophy: (t: Trophy, earned: boolean) => void;
}) {
  const topH = (width * 240) / 360;
  return (
    <View>
      <View style={{ width, height: topH }}>
        <Image source={ROOM_ART.top} style={StyleSheet.absoluteFill} contentFit="fill" accessible={false} />
        <View style={styles.titleRow}>
          <View style={styles.plaque}>
            <Text variant="heading" color={INK} accessibilityRole="header">
              My shelf
            </Text>
            <Text variant="caption" color={INK}>{`${won} of ${GIFTS.length} gifts`}</Text>
          </View>
          <View style={styles.plaque} accessible accessibilityLabel={`${toffees} toffees`}>
            <View style={styles.toffees}>
              <ToffeeArt colour="mango" size={36} />
              <Text variant="heading" color={INK}>
                {toffees}
              </Text>
            </View>
          </View>
        </View>
      </View>
      {/* the six trophies, three to a shelf */}
      {[trophies.slice(0, 3), trophies.slice(3)].map((row, r) => (
        <View key={r}>
          <View style={styles.trophyRow}>
            {row.map(({ trophy, earned }) => {
              const art = TROPHY_ART[trophy.emblem];
              return (
                <Pressable
                  key={trophy.id}
                  onPress={() => onTrophy(trophy, earned)}
                  style={styles.trophy}
                  accessibilityRole="button"
                  accessibilityLabel={`${trophy.label}${earned ? '' : ', not yet'}`}
                >
                  {art ? (
                    <Image source={earned ? art.still : art.soon} style={styles.trophyImage} contentFit="contain" accessible={false} />
                  ) : null}
                  <View style={[styles.tag, earned ? null : styles.tagSoft]}>
                    <Text variant="caption" color={INK} center numberOfLines={1}>
                      {trophy.label}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
          <Image source={ROOM_ART.shelf} style={{ width, height: SHELF_H }} contentFit="fill" accessible={false} />
        </View>
      ))}
    </View>
  );
}

const ShelfRow = memo(function ShelfRow({ spots, onSpot }: { spots: Spot[]; onSpot: (s: Spot) => void }) {
  const { width } = useWindowDimensions();
  return (
    <View style={{ height: ROW_H }}>
      <View style={styles.spots}>
        {spots.map((s) => (
          <GiftSpot key={s.gift.day} spot={s} onPress={onSpot} />
        ))}
      </View>
      <Image source={ROOM_ART.shelf} style={{ width, height: SHELF_H }} contentFit="fill" accessible={false} />
    </View>
  );
});

const GiftSpot = memo(function GiftSpot({ spot, onPress }: { spot: Spot; onPress: (s: Spot) => void }) {
  const { gift, status } = spot;
  const { transform, play } = useGiftMotion(status === 'open' ? gift.motion : 'wiggle');
  const [pulse] = useState(() => new Animated.Value(0));
  const opening = useRef<ReturnType<typeof setTimeout> | null>(null);
  const art = GIFT_ART[gift.id];

  useEffect(() => {
    // the next gift to win, and a won box, breathe gently so the child sees them
    if (status !== 'next' && status !== 'boxed') return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [status, pulse]);

  useEffect(() => () => {
    if (opening.current) clearTimeout(opening.current);
  }, []);

  const press = () => {
    if (status === 'open') {
      play();
      playSound(giftSound(gift));
      // let the little tap motion play before the close-up opens
      if (opening.current) clearTimeout(opening.current);
      opening.current = setTimeout(() => onPress(spot), 650);
      return;
    }
    if (status === 'boxed') playSound('rustle');
    else play();
    onPress(spot);
  };

  const breathe =
    status === 'boxed'
      ? [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] }) }]
      : [];
  const source =
    status === 'open' ? art?.still : status === 'boxed' ? BOX_ART[isGoldenGiftDay(gift.day) ? 'gold' : 'plain'].ribbon[0] : art?.soon;
  const label = status === 'open' ? gift.label : status === 'boxed' ? 'Tap to open' : `Day ${gift.day}`;
  return (
    <Pressable
      onPress={press}
      style={styles.spot}
      accessibilityRole="button"
      accessibilityLabel={
        status === 'open' ? gift.label : status === 'boxed' ? 'A present to open' : `A gift to win on day ${gift.day}`
      }
    >
      <Animated.View style={{ transform: [...transform, ...breathe] }}>
        <Animated.View style={status === 'next' ? { opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] }) } : null}>
          {source ? (
            <Image
              source={source}
              style={[styles.spotImage, status === 'soon' && styles.dim]}
              contentFit="contain"
              accessible={false}
            />
          ) : null}
        </Animated.View>
      </Animated.View>
      <View style={[styles.tag, status === 'open' ? null : styles.tagSoft]}>
        <Text variant="caption" color={INK} center numberOfLines={1}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F2C49A' },
  wall: { width: 180, height: 180 },
  list: { paddingBottom: spacing.xl },
  titleRow: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    bottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  plaque: {
    backgroundColor: 'rgba(255, 246, 228, 0.92)',
    borderRadius: 18,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderWidth: 2,
    borderColor: '#C98E5A',
  },
  toffees: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  trophyRow: { height: TROPHY_H, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-end', paddingHorizontal: spacing.sm },
  trophy: { width: 108, height: TROPHY_H, alignItems: 'center', justifyContent: 'flex-end' },
  trophyImage: { width: TROPHY, height: TROPHY },
  spots: { height: SPOT_H, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-end', paddingHorizontal: spacing.sm },
  spot: { width: 108, height: SPOT_H, alignItems: 'center', justifyContent: 'flex-end' },
  spotImage: { width: SPOT, height: SPOT },
  dim: { opacity: 0.75 },
  tag: {
    marginTop: -4,
    marginBottom: 2,
    backgroundColor: 'rgba(255, 246, 228, 0.92)',
    borderRadius: 10,
    paddingHorizontal: spacing.sm,
    maxWidth: 108,
  },
  tagSoft: { backgroundColor: 'rgba(255, 246, 228, 0.6)' },
  modal: { flex: 1, backgroundColor: '#FFF6E3' },
  unboxing: { justifyContent: 'center' },
});
