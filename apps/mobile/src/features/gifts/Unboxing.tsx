import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import { Button, Text } from '@/components/ui';
import { playSound, warmSounds } from '@/features/audio/sounds';
import { colors, spacing } from '@/theme/tokens';
import { BOX_ART, GIFT_ART, ROOM_ART } from './art.generated';
import { Confetti } from './Confetti';
import { GIFT_LINES, giftLine, giftSound, isGoldenGiftDay, type Gift } from './gifts';

const TITLE_H = 72;
const STAGE = 360;
const SHELF_AREA = 130;
const BOX = 240;
const GIFT = 220;
const SHELF_W = 340;
const SHELF_H = (SHELF_W * 50) / 360;
const TAPS = 3;
/** Where the gift's centre sits, measured from the stage centre: in the box, risen, on the shelf. */
const BOX_BOTTOM = 20;
const IN_BOX_Y = STAGE / 2 - BOX_BOTTOM - BOX / 2;
/** High enough that the gift floats clear above the open box. */
const RISEN_Y = -90;
const ON_SHELF_SCALE = 0.7;
/** The model stands about a quarter of the picture below its centre; this puts it on the shelf top. */
const SHELF_Y = STAGE / 2 + SHELF_AREA - SHELF_H + 10 - 0.26 * GIFT * ON_SHELF_SCALE;
/** Confetti bursts from the top of the box. */
const BURST_Y = STAGE - BOX_BOTTOM - BOX * 0.7;
const NUDGE_MS = 3500;
/**
 * Pictures waiting their turn are drawn almost invisibly rather than hidden: Android skips views
 * that are fully transparent, so their pictures would only reach the graphics chip at the moment
 * they appear, mid-animation (that made the opening stutter on a 2 GB phone).
 */
const WAITING = 0.01;

type Phase = 'arrive' | 'taps' | 'opening' | 'reveal' | 'shelf' | 'done';

/** Haptics are a bonus: never let a phone without them (or a test) break the moment. */
const quietly = (run: () => Promise<void> | undefined) => {
  try {
    void Promise.resolve(run()).catch(() => undefined);
  } catch {
    // no haptics here
  }
};
const haptic = (style: Haptics.ImpactFeedbackStyle) => quietly(() => Haptics.impactAsync(style));

/**
 * Opening a gift: the box drops in and bounces; the child taps it three times (it shakes and the
 * ribbon loosens each time); it pops open with confetti; the gift rises, turning, and makes its
 * sound while the buddy says what it is; then it flies down onto a little shelf. All movement
 * runs on the native thread and every picture is pre-rendered, so slower phones keep up.
 */
export function Unboxing({
  gift,
  say,
  doneLabel,
  onOpened,
  onDone,
}: {
  gift: Gift;
  say: (text: string) => void;
  doneLabel: string;
  /** Called once the box is open (the gift counts as opened from then on). */
  onOpened: () => void;
  onDone: () => void;
}) {
  const kind = isGoldenGiftDay(gift.day) ? 'gold' : 'plain';
  const art = GIFT_ART[gift.id];
  const box = BOX_ART[kind];
  const [phase, setPhase] = useState<Phase>('arrive');
  const [taps, setTaps] = useState(0);
  const [openedStill, setOpenedStill] = useState(false);
  const [confetti, setConfetti] = useState(0);
  const [enter] = useState(() => new Animated.Value(0));
  const [shake] = useState(() => new Animated.Value(0));
  const [rise] = useState(() => new Animated.Value(0));
  const [fly] = useState(() => new Animated.Value(0));
  const openRef = useRef<Image>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const lastTap = useRef(0);
  const tapCount = useRef(0);
  const later = (ms: number, fn: () => void) => {
    timers.current.push(setTimeout(fn, ms));
  };

  const wobble = (size: number) => {
    shake.stopAnimation();
    shake.setValue(0);
    const step = (v: number) => Animated.timing(shake, { toValue: v * size, duration: 55, easing: Easing.linear, useNativeDriver: true });
    Animated.sequence([step(1), step(-1), step(0.8), step(-0.6), step(0)]).start();
  };

  useEffect(() => {
    lastTap.current = Date.now();
    // Sound players are made before this screen where possible (the shelf and the day screen get
    // them ready); anything still missing is made after the box has landed, not during the drop.
    later(1300, () => warmSounds(['rustle', 'tada', 'golden', 'plink', giftSound(gift)]));
    // the box drops in and bounces, then waits for taps
    later(250, () => {
      playSound('boop');
      Animated.spring(enter, { toValue: 1, friction: 5, tension: 60, useNativeDriver: true }).start(() => {
        setPhase((p) => (p === 'arrive' ? 'taps' : p));
        lastTap.current = Date.now();
      });
      say(GIFT_LINES.arrive);
      say(GIFT_LINES.tap);
    });
    const list = timers.current;
    return () => list.forEach(clearTimeout);
    // set up once for this gift
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // A gentle nudge when the box has waited a while.
  useEffect(() => {
    if (phase !== 'taps') return;
    const id = setInterval(() => {
      if (Date.now() - lastTap.current < NUDGE_MS) return;
      lastTap.current = Date.now();
      wobble(0.5);
      say(GIFT_LINES.tap);
    }, 500);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);


  const open = () => {
    setPhase('opening');
    later(200, () => {
      // if the picture cannot animate, the still of the open box simply appears a moment later
      quietly(() => openRef.current?.startAnimating());
      // the animation is 12 frames (0.4 s); then the still of the open box stays
      later(420, () => setOpenedStill(true));
      setConfetti((c) => c + 1);
      playSound(kind === 'gold' ? 'golden' : 'tada');
      quietly(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
      onOpened();
    });
    later(520, () => {
      setPhase('reveal');
      playSound(giftSound(gift));
      say(giftLine(gift));
      Animated.spring(rise, { toValue: 1, friction: 6, tension: 40, useNativeDriver: true }).start();
    });
    later(3300, () => {
      setPhase('shelf');
      Animated.timing(fly, { toValue: 1, duration: 750, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }).start(() => {
        playSound('plink');
        haptic(Haptics.ImpactFeedbackStyle.Light);
        setPhase('done');
        say(GIFT_LINES.shelf);
      });
    });
  };

  const onTap = () => {
    // counted in a ref, so quick taps in a row are never lost to a render that has not happened yet
    if (tapCount.current >= TAPS) return;
    lastTap.current = Date.now();
    const next = ++tapCount.current;
    setTaps(next);
    wobble(1);
    playSound('rustle');
    haptic(next < TAPS ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Medium);
    if (next >= TAPS) open();
  };

  const boxStyle = {
    opacity: fly.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 0.4, 0] }),
    transform: [
      { translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [-STAGE - 200, 0] }) },
      { rotate: shake.interpolate({ inputRange: [-1, 1], outputRange: ['-9deg', '9deg'] }) },
      { scaleX: shake.interpolate({ inputRange: [-1, 0, 1], outputRange: [1.04, 1, 1.04] }) },
    ],
  };
  const giftStyle = {
    opacity: rise.interpolate({ inputRange: [0, 0.15, 1], outputRange: [WAITING, 1, 1] }),
    transform: [
      {
        translateY: Animated.add(
          rise.interpolate({ inputRange: [0, 1], outputRange: [IN_BOX_Y, RISEN_Y] }),
          fly.interpolate({ inputRange: [0, 0.35, 1], outputRange: [0, -40, SHELF_Y - RISEN_Y] }),
        ),
      },
      {
        scale: Animated.multiply(
          rise.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }),
          fly.interpolate({ inputRange: [0, 1], outputRange: [1, ON_SHELF_SCALE] }),
        ),
      },
    ],
  };

  const opening = phase !== 'arrive' && phase !== 'taps';
  const ribbon = Math.min(taps, TAPS);
  return (
    <View style={styles.root}>
      <View style={styles.title}>
        <Text variant="title" center accessibilityRole="header">
          {phase === 'reveal' || phase === 'shelf' || phase === 'done' ? gift.label : GIFT_LINES.arrive}
        </Text>
      </View>

      <Pressable
        onPress={onTap}
        disabled={opening}
        style={styles.stage}
        accessibilityRole="button"
        accessibilityLabel={opening ? gift.label : 'A present. Tap the box to open it.'}
      >
        <Animated.View style={[styles.box, boxStyle]}>
          {/* every ribbon state is drawn once and only the current one is shown, so taps never flicker */}
          {box.ribbon.map((src, i) => (
            <Image
              key={i}
              source={src}
              style={[styles.boxImage, { opacity: !opening && ribbon === i ? 1 : WAITING }]}
              contentFit="contain"
              accessible={false}
            />
          ))}
          <Image
            ref={openRef}
            source={box.open}
            autoplay={false}
            style={[styles.boxImage, { opacity: opening && !openedStill ? 1 : WAITING }]}
            contentFit="contain"
            accessible={false}
          />
          <Image
            source={box.opened}
            style={[styles.boxImage, { opacity: openedStill ? 1 : WAITING }]}
            contentFit="contain"
            accessible={false}
          />
        </Animated.View>
        <View pointerEvents="none" style={styles.burst}>
          <Confetti fire={confetti} count={kind === 'gold' ? 30 : 22} spread={kind === 'gold' ? 170 : 150} />
        </View>
        {!opening ? <TapDots taps={ribbon} /> : null}
      </Pressable>

      <View style={styles.shelfArea}>
        <Image source={ROOM_ART.shelf} style={styles.shelf} contentFit="fill" accessible={false} />
      </View>

      {art ? (
        <Animated.View pointerEvents="none" style={[styles.gift, giftStyle]}>
          <Image
            source={art.spin}
            style={[styles.giftImage, { opacity: phase === 'done' ? WAITING : 1 }]}
            contentFit="contain"
            accessible={false}
          />
          <Image
            source={art.still}
            style={[styles.giftImage, { opacity: phase === 'done' ? 1 : WAITING }]}
            contentFit="contain"
            accessible={false}
          />
        </Animated.View>
      ) : null}

      <View style={styles.footer}>
        {phase === 'done' ? <Button label={doneLabel} onPress={onDone} /> : null}
      </View>
    </View>
  );
}

/** Three little dots under the box: one fills with each tap. */
function TapDots({ taps }: { taps: number }) {
  return (
    <View style={styles.dots} accessible={false}>
      {Array.from({ length: TAPS }, (_, i) => (
        <View key={i} style={[styles.dot, i < taps && styles.dotOn]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignSelf: 'stretch', alignItems: 'center' },
  title: { height: TITLE_H, justifyContent: 'center', paddingHorizontal: spacing.lg },
  stage: { height: STAGE, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'flex-end' },
  box: { width: BOX, height: BOX, marginBottom: BOX_BOTTOM },
  burst: { position: 'absolute', left: 0, right: 0, top: BURST_Y - 1, height: 2 },
  boxImage: { ...StyleSheet.absoluteFill },
  shelfArea: { height: SHELF_AREA, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'flex-end' },
  shelf: { width: SHELF_W, height: SHELF_H },
  gift: {
    position: 'absolute',
    top: TITLE_H + STAGE / 2 - GIFT / 2,
    width: GIFT,
    height: GIFT,
  },
  giftImage: { ...StyleSheet.absoluteFill },
  dots: { position: 'absolute', bottom: 0, flexDirection: 'row', gap: spacing.sm },
  dot: { width: 14, height: 14, borderRadius: 7, backgroundColor: colors.border },
  dotOn: { backgroundColor: colors.primary },
  footer: { minHeight: 64, alignSelf: 'stretch', justifyContent: 'center', paddingHorizontal: spacing.lg, paddingTop: spacing.md },
});
