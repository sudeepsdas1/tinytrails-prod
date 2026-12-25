import { Image } from 'expo-image';
import { memo, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useIsFocused, useRouter } from 'expo-router';
import { Animated, Easing, FlatList, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Defs, LinearGradient as SvgLinear, Path, Rect, Stop } from 'react-native-svg';
import { playSound, warmSounds } from '@/features/audio/sounds';
import { BOX_ART, GIFT_ART, ROOM_ART, TROPHY_ART } from '@/features/gifts/art.generated';
import { GIFT_LINES, GIFTS, giftSound, isGoldenGiftDay, type Gift } from '@/features/gifts/gifts';
import { useGiftMotion } from '@/features/gifts/motion';
import { selectOpened, useGiftStore } from '@/features/gifts/store';
import { useActiveChild } from '@/features/profiles/hooks';
import { selectStoryRecords, storyListens, useStoryStore } from '@/features/stories/store';
import { dayKey, selectChildProgress, useProgressStore } from '@/features/progress/store';
import { computeStreak } from '@/features/progress/streak';
import { useVoice } from '@/features/voice/useVoice';
import { clock } from '@/lib/clock';
import { colors, fonts, spacing } from '@/theme/tokens';
import { TROPHIES, monthsFinished, type Trophy, type TrophyStats } from './trophies';

const PER_SHELF = 3;
/**
 * Every gift and trophy (and the outline of one still to win) is drawn this big. The pictures have
 * see-through room round the toy, so a picture is a little wider than its slot and sits slightly
 * into the space under it, which puts the toy itself close to the shelf.
 */
const ITEM = 126;
const SLOT_W = 112;
const SLOT_H = 150;
const ITEM_SINK = 12;
/** A thin shelf board: its top face, its front (where the labels sit) and its soft shadow. */
const BOARD_TOP = 7;
const BOARD_FRONT = 22;
const BOARD_SHADOW = 6;
const ROW_H = SLOT_H + BOARD_TOP + BOARD_FRONT + BOARD_SHADOW;
/** The "My gifts" and "My trophies" signs. */
const SIGN_H = 60;
const INK = '#5A3A1E';

/** Where a gift is: still to win, won but in its box, or opened and on the shelf. */
type Status = 'soon' | 'next' | 'boxed' | 'open';

interface Spot {
  gift: Gift;
  status: Status;
}

interface TrophySpot {
  trophy: Trophy;
  earned: boolean;
  label: string;
}

type Row =
  | { kind: 'sign'; key: string; title: string }
  | { kind: 'gifts'; key: string; spots: Spot[] }
  | { kind: 'trophies'; key: string; items: TrophySpot[] };

const rowHeight = (r: Row) => (r.kind === 'sign' ? SIGN_H : ROW_H);

/**
 * The Memories room: a cozy treehouse room with thin wooden shelves, three to a row: "My gifts"
 * (the 36 gifts, one every 10 finished days) and "My trophies" (nine kinds). Gifts and trophies
 * still to win show as a soft glowing outline with the day (or what wins it); a won gift waits in
 * its box until the child opens it. The counter at the top says how many of each are won.
 */
export function MemoriesRoom() {
  const { active } = useActiveChild();
  const { say } = useVoice();
  const { width } = useWindowDimensions();
  const progress = useProgressStore(selectChildProgress(active?.id));
  const opened = useGiftStore(selectOpened(active?.id));
  const stories = useStoryStore(selectStoryRecords(active?.id));
  const router = useRouter();
  const list = useRef<FlatList<Row>>(null);
  // the breathing gifts stop while another screen (a gift close-up, the unboxing) is on top
  const focused = useIsFocused();

  useEffect(() => {
    const id = setTimeout(() => warmSounds(['boop', 'rustle', 'tada', 'golden', 'plink', 'chime']), 800);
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

  const stats: TrophyStats = useMemo(() => {
    const days = Object.values(progress.days).filter((d) => d.level === 1);
    return {
      isDone,
      daysDone: days.length,
      longestStreak: computeStreak(
        days.map((d) => d.completedOn),
        clock.today(),
      ).longest,
      ...storyListens(stories),
    };
  }, [progress.days, isDone, stories]);

  const trophies: TrophySpot[] = useMemo(() => {
    const months = monthsFinished(isDone);
    return TROPHIES.map((trophy) => ({
      trophy,
      earned: trophy.earned(stats),
      label: trophy.id === 'forest' && months > 1 ? `${months} months` : trophy.label,
    }));
  }, [stats, isDone]);

  const rows: Row[] = useMemo(() => {
    const out: Row[] = [{ kind: 'sign', key: 'sign-gifts', title: 'My gifts' }];
    for (let i = 0; i < spots.length; i += PER_SHELF) out.push({ kind: 'gifts', key: `g${i}`, spots: spots.slice(i, i + PER_SHELF) });
    out.push({ kind: 'sign', key: 'sign-trophies', title: 'My trophies' });
    for (let i = 0; i < trophies.length; i += PER_SHELF) out.push({ kind: 'trophies', key: `t${i}`, items: trophies.slice(i, i + PER_SHELF) });
    return out;
  }, [spots, trophies]);
  const offsets = useMemo(() => {
    const o: number[] = [];
    let y = 0;
    for (const r of rows) {
      o.push(y);
      y += rowHeight(r);
    }
    return o;
  }, [rows]);
  const trophySign = rows.findIndex((r) => r.key === 'sign-trophies');

  const won = spots.filter((s) => s.status === 'open' || s.status === 'boxed').length;
  const trophiesWon = trophies.filter((t) => t.earned).length;

  const onSpot = useCallback(
    (s: Spot) => {
      if (s.status === 'boxed') router.push(`/gift/${s.gift.day}?open=1`);
      else if (s.status === 'open') router.push(`/gift/${s.gift.day}`);
      else say(GIFT_LINES.later);
    },
    [say, router],
  );
  const onTrophy = useCallback(
    (t: TrophySpot) => {
      playSound(t.earned ? 'chime' : 'boop');
      say(t.earned ? t.trophy.line : GIFT_LINES.later);
    },
    [say],
  );

  const header = (
    <Header
      width={width}
      won={won}
      trophiesWon={trophiesWon}
      onTrophies={() => list.current?.scrollToIndex({ index: trophySign, animated: true })}
    />
  );

  return (
    <View style={styles.root}>
      <PlankWall width={width} />
      <FlatList
        ref={list}
        data={rows}
        keyExtractor={(r) => r.key}
        renderItem={({ item }) =>
          item.kind === 'sign' ? (
            <ShelfSign title={item.title} />
          ) : item.kind === 'gifts' ? (
            <GiftShelf spots={item.spots} onSpot={onSpot} animate={focused} />
          ) : (
            <TrophyShelf items={item.items} onTrophy={onTrophy} />
          )
        }
        extraData={focused}
        ListHeaderComponent={header}
        getItemLayout={(_d, index) => ({ length: rows[index] ? rowHeight(rows[index]) : ROW_H, offset: (offsets[index] ?? 0) + headerHeight(width), index })}
        initialNumToRender={5}
        maxToRenderPerBatch={3}
        windowSize={5}
        removeClippedSubviews
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const headerHeight = (width: number) => (width * 240) / 360;

/** The window and bunting at the top, with the counters on a ribbon: "3 of 36 gifts", "1 of 9 trophies". */
function Header({ width, won, trophiesWon, onTrophies }: { width: number; won: number; trophiesWon: number; onTrophies: () => void }) {
  return (
    <View style={{ width, height: headerHeight(width) }}>
      <Image source={ROOM_ART.top} style={StyleSheet.absoluteFill} contentFit="fill" accessible={false} />
      <View style={styles.counters}>
        <View accessible accessibilityRole="header" accessibilityLabel={`${won} of ${GIFTS.length} gifts`}>
          <Ribbon>
            <Image source={BOX_ART.plain.ribbon[0]} style={styles.ribbonIcon} contentFit="contain" accessible={false} />
            <Text style={styles.ribbonText}>{`${won} of ${GIFTS.length} gifts`}</Text>
          </Ribbon>
        </View>
        <Pressable onPress={onTrophies} accessibilityRole="button" accessibilityLabel={`${trophiesWon} of ${TROPHIES.length} trophies`} hitSlop={12} style={styles.trophyCount}>
          <Image source={TROPHY_ART.cup?.still} style={styles.trophyIcon} contentFit="contain" accessible={false} />
          <Text style={styles.trophyCountText}>{`${trophiesWon} of ${TROPHIES.length} trophies`}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const RIBBON_W = 272;
const RIBBON_H = 66;

/** A red satin ribbon with folded tails, drawn with soft shading so it looks like it has depth. */
function Ribbon({ children }: { children: ReactNode }) {
  return (
    <View style={{ width: RIBBON_W, height: RIBBON_H }}>
      <Svg width={RIBBON_W} height={RIBBON_H} viewBox={`0 0 ${RIBBON_W} ${RIBBON_H}`} style={StyleSheet.absoluteFill}>
        <Defs>
          <SvgLinear id="band" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#FF7A7A" />
            <Stop offset="0.55" stopColor="#E8505B" />
            <Stop offset="1" stopColor="#C93C48" />
          </SvgLinear>
          <SvgLinear id="tail" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#D2434F" />
            <Stop offset="1" stopColor="#A9303B" />
          </SvgLinear>
        </Defs>
        {/* tails behind, then the folds, then the band */}
        <Path d={`M0 20 H40 V62 H0 L14 41 Z`} fill="url(#tail)" />
        <Path d={`M${RIBBON_W} 20 H${RIBBON_W - 40} V62 H${RIBBON_W} L${RIBBON_W - 14} 41 Z`} fill="url(#tail)" />
        <Path d={`M26 52 L40 62 V52 Z`} fill="#8E2631" />
        <Path d={`M${RIBBON_W - 26} 52 L${RIBBON_W - 40} 62 V52 Z`} fill="#8E2631" />
        <Rect x={26} y={4} width={RIBBON_W - 52} height={48} rx={12} fill="url(#band)" />
        <Rect x={38} y={9} width={RIBBON_W - 76} height={5} rx={2.5} fill="#FFFFFF" opacity={0.35} />
      </Svg>
      <View style={styles.ribbonWords}>{children}</View>
    </View>
  );
}

/** A small wooden sign over a set of shelves. */
const ShelfSign = memo(function ShelfSign({ title }: { title: string }) {
  return (
    <View style={styles.signRow}>
      <View style={styles.sign} accessible accessibilityRole="header">
        <Text style={styles.signText}>{title}</Text>
      </View>
    </View>
  );
});

/** The thin shelf board: a lighter top face, the front with each item's label, and a soft shadow. */
function Board({ labels }: { labels: { key: string; text: string; won: boolean }[] }) {
  return (
    <View>
      <View style={styles.boardTop} />
      <View style={styles.boardFront}>
        {labels.map((l) => (
          <Text key={l.key} style={[styles.label, !l.won && styles.labelSoon]} numberOfLines={1} adjustsFontSizeToFit>
            {l.text}
          </Text>
        ))}
      </View>
      <View style={styles.boardShadow} />
    </View>
  );
}

const GiftShelf = memo(function GiftShelf({ spots, onSpot, animate }: { spots: Spot[]; onSpot: (s: Spot) => void; animate: boolean }) {
  return (
    <View style={styles.row}>
      <View style={styles.slots}>
        {spots.map((s) => (
          <GiftSpot key={s.gift.day} spot={s} onPress={onSpot} animate={animate} />
        ))}
      </View>
      <Board
        labels={spots.map((s) => ({
          key: String(s.gift.day),
          text: s.status === 'open' ? s.gift.label : s.status === 'boxed' ? 'Tap to open' : `Day ${s.gift.day}`,
          won: s.status === 'open' || s.status === 'boxed',
        }))}
      />
    </View>
  );
});

const TrophyShelf = memo(function TrophyShelf({ items, onTrophy }: { items: TrophySpot[]; onTrophy: (t: TrophySpot) => void }) {
  return (
    <View style={styles.row}>
      <View style={styles.slots}>
        {items.map((t) => {
          const art = TROPHY_ART[t.trophy.emblem];
          return (
            <Pressable
              key={t.trophy.id}
              onPress={() => onTrophy(t)}
              style={styles.slot}
              accessibilityRole="button"
              accessibilityLabel={`${t.label}${t.earned ? '' : ', not yet'}`}
            >
              {art ? <Image source={t.earned ? art.still : art.soon} style={styles.item} contentFit="contain" accessible={false} /> : null}
            </Pressable>
          );
        })}
      </View>
      <Board labels={items.map((t) => ({ key: t.trophy.id, text: t.label, won: t.earned }))} />
    </View>
  );
});

/** Plank colours and the groove between planks, from the rendered wall (tools/story-videos). */
const PLANKS = ['#F8C292', '#F8BD86', '#F8C798', '#F7C08C', '#F9C595'];
const GROOVE = '#945E23';
const PLANK_W = 30;

/**
 * The treehouse wall: plain coloured stripes, fixed behind the scrolling shelves. Vertical planks
 * look the same whether they move or not, and flat colour is the cheapest thing a phone can draw
 * (a wall picture per shelf row made scrolling stutter on a 2 GB phone).
 */
const PlankWall = memo(function PlankWall({ width }: { width: number }) {
  const count = Math.ceil(width / PLANK_W) + 1;
  return (
    <View pointerEvents="none" style={styles.wall}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[styles.plank, { backgroundColor: PLANKS[i % PLANKS.length] }]} />
      ))}
    </View>
  );
});

const GiftSpot = memo(function GiftSpot({
  spot,
  onPress,
  animate,
}: {
  spot: Spot;
  onPress: (s: Spot) => void;
  animate: boolean;
}) {
  const { gift, status } = spot;
  const { transform, play } = useGiftMotion(status === 'open' ? gift.motion : 'wiggle');
  const [pulse] = useState(() => new Animated.Value(0));
  const opening = useRef<ReturnType<typeof setTimeout> | null>(null);
  const art = GIFT_ART[gift.id];

  useEffect(() => {
    // the next gift to win, and a won box, breathe gently so the child sees them
    if (!animate || (status !== 'next' && status !== 'boxed')) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [status, pulse, animate]);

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
  return (
    <Pressable
      onPress={press}
      style={styles.slot}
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
              style={[styles.item, status === 'soon' && styles.dim]}
              contentFit="contain"
              accessible={false}
            />
          ) : null}
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8C292' },
  wall: { ...StyleSheet.absoluteFill, flexDirection: 'row' },
  plank: { width: PLANK_W, borderLeftWidth: 1.5, borderLeftColor: GROOVE },
  list: { paddingBottom: spacing.xl },
  counters: { position: 'absolute', left: 0, right: 0, bottom: spacing.sm, alignItems: 'center', gap: 4 },
  ribbonWords: { ...StyleSheet.absoluteFill, bottom: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  ribbonIcon: { width: 36, height: 36 },
  ribbonText: { fontFamily: fonts.extrabold, fontSize: 20, lineHeight: 26, color: colors.white, textShadowColor: '#8E2631', textShadowRadius: 3, textShadowOffset: { width: 0, height: 1 } },
  trophyCount: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingLeft: 4, paddingRight: 12, paddingVertical: 2, borderRadius: 16, backgroundColor: 'rgba(255, 246, 228, 0.94)', borderWidth: 2, borderColor: '#C98E5A' },
  trophyIcon: { width: 26, height: 26 },
  trophyCountText: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 18, color: INK },
  signRow: { height: SIGN_H, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 6 },
  sign: { paddingHorizontal: spacing.lg, paddingVertical: 6, borderRadius: 14, backgroundColor: '#E9A866', borderBottomWidth: 4, borderBottomColor: '#A9652C' },
  signText: { fontFamily: fonts.extrabold, fontSize: 18, lineHeight: 22, color: '#FFF6E5', textShadowColor: '#8A5527', textShadowRadius: 2, textShadowOffset: { width: 0, height: 1 } },
  row: { height: ROW_H },
  slots: { height: SLOT_H, flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'flex-end', paddingHorizontal: spacing.sm },
  slot: { width: SLOT_W, height: SLOT_H, alignItems: 'center', justifyContent: 'flex-end' },
  item: { width: ITEM, height: ITEM, marginBottom: -ITEM_SINK },
  dim: { opacity: 0.9 },
  boardTop: { height: BOARD_TOP, marginHorizontal: spacing.sm, backgroundColor: '#EDB57C', borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  boardFront: {
    height: BOARD_FRONT,
    marginHorizontal: spacing.xs,
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
    backgroundColor: '#C98648',
    borderRadius: 4,
    borderBottomWidth: 3,
    borderBottomColor: '#A0652F',
  },
  label: { width: SLOT_W, textAlign: 'center', fontFamily: fonts.bold, fontSize: 12, lineHeight: 15, color: '#FFF6E5' },
  labelSoon: { color: '#F5D9B5' },
  boardShadow: { height: BOARD_SHADOW, marginHorizontal: spacing.md, backgroundColor: 'rgba(110, 62, 24, 0.16)', borderBottomLeftRadius: 6, borderBottomRightRadius: 6 },
});
