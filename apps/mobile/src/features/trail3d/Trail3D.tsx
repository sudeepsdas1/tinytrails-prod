import { Illustration } from '@tinytrails/art';
import type { OutlineEntry } from '@tinytrails/content';
import { GLView, type ExpoWebGLRenderingContext } from 'expo-gl';
import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, AppState, Easing, PanResponder, Pressable, StyleSheet, View } from 'react-native';
import * as THREE from 'three';
import { Text } from '@/components/ui';
import { recordError } from '@/features/analytics/analytics';
import { LETS_GO, NEW_FRIEND } from '@/features/level1/howto';
import { surpriseAnimal } from '@/features/trail/scenery';
import { useTrailWalk } from '@/features/trail/walk';
import { colors, radius, spacing } from '@/theme/tokens';
import { friendOf, makeProjector, useMonthFriends, type OnScreen } from './friends';
import { PIXELS_PER_DAY, cameraFor, clamp, dayPoint, labelSide } from './path';
import { markBroken, markStopped, markWorking } from './safety';
import { createWorld, type StopStatus, type World } from './world';

/** What the drag handlers remember between events: the view position and the glide frame. */
class Motion {
  t = 0;
  glide = 0;
  /** The drag position waiting for the next frame, and that frame. */
  pending = 0;
  moveFrame = 0;
  follow(t: number) {
    this.t = t;
  }
}

/** Stops drawn behind and ahead of the view centre. */
const BEHIND = 2;
const AHEAD = 11;
/** The forest is rebuilt when the view moves this many stops from where it was last built. */
const REBUILD_EVERY = 12;

interface Props {
  outline: readonly OutlineEntry[];
  themes: Record<number, string>;
  buddy: string;
  childId: string;
  nextDay: number;
  isDone: (day: number) => boolean;
  isOpen: (day: number) => boolean;
  header?: ReactNode;
  say: (text: string) => void;
  onOpen: (day: number) => void;
  onLocked: (day: number) => void;
  /** The phone cannot draw 3D: the caller shows the flat trail instead. */
  onFail: () => void;
  /** Another screen is on top: stop drawing (the GL loop costs battery and makes games stutter). */
  paused?: boolean;
}

const statusFor = (props: Pick<Props, 'outline' | 'isDone' | 'isOpen' | 'nextDay'>, i: number): StopStatus => {
  const day = props.outline[i]?.day ?? i + 1;
  if (props.isDone(day)) return 'done';
  if (day === props.nextDay) return 'next';
  return props.isOpen(day) ? 'open' : 'locked';
};

function poseCamera(camera: THREE.PerspectiveCamera, t: number, aspect: number) {
  const pose = cameraFor(t, aspect);
  camera.fov = pose.fov;
  camera.aspect = aspect;
  camera.position.set(pose.position.x, pose.position.y, pose.position.z);
  camera.lookAt(pose.target.x, pose.target.y, pose.target.z);
  camera.updateProjectionMatrix();
}

/** The pill's contents. Memoised on a coarse size step, so dragging only moves it. */
const PillContent = memo(function PillContent({
  day,
  status,
  step,
}: {
  day: number;
  status: StopStatus;
  step: number;
}) {
  const s = step / 20;
  return (
    <>
      {status === 'done' ? <Illustration slug="check" size={26 * s} /> : null}
      {status === 'locked' ? <Illustration slug="lock" size={24 * s} /> : null}
      <Text
        variant="bodyStrong"
        color={status === 'next' ? colors.surface : colors.ink}
        style={{ fontSize: 17 * s, lineHeight: 22 * s }}
        numberOfLines={1}
      >
        {`Day ${day}`}
      </Text>
    </>
  );
});

/** An animal beside a stop; redrawn only when its size changes by a few pixels. */
const StopAnimal = memo(function StopAnimal({ slug, size }: { slug: string; size: number }) {
  return <Illustration slug={slug} size={size} />;
});

/**
 * One day stop's tappable label: "Day 12" beside the stop, with a tick or a lock. Every prop is a
 * plain number or string (positions rounded to whole pixels) so `memo` skips labels that have not
 * moved, and those that did move only change their position.
 */
const StopLabel = memo(function StopLabel({
  day,
  status,
  x,
  y,
  scale,
  side,
  monthSign,
  animal,
  onPick,
}: {
  day: number;
  status: StopStatus;
  x: number;
  y: number;
  /** Pixels per world unit, rounded to half a pixel. */
  scale: number;
  side: -1 | 1;
  monthSign?: string;
  animal?: string;
  onPick: (day: number) => void;
}) {
  // Sizes move in steps of 5%, so the pill's insides are redrawn rarely while dragging.
  const step = Math.round(clamp(scale / 34, 0.55, 1.15) * 20);
  const s = step / 20;
  const disc = Math.max(56, scale * 2.6);
  const pillWidth = 108 * s;
  const gap = scale * 1.5 + 6;
  const left = side > 0 ? x + gap : x - gap - pillWidth;
  const animalSize = Math.round((scale * 2.8) / 4) * 4;
  const onPress = () => onPick(day);
  return (
    <>
      {animal ? (
        <View
          pointerEvents="none"
          style={[
            styles.abs,
            { left: x - side * (gap + scale * 2.4) - animalSize / 2, top: y - scale * 2.6 },
          ]}
        >
          <StopAnimal slug={animal} size={animalSize} />
        </View>
      ) : null}
      {monthSign ? (
        <View
          pointerEvents="none"
          style={[styles.abs, styles.sign, { left: left - 10 * s, top: y - 54 * s, transform: [{ scale: s }] }]}
        >
          <Text variant="caption" color={colors.ink} numberOfLines={1}>
            {monthSign}
          </Text>
        </View>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Day ${day}${status === 'done' ? ', done' : status === 'locked' ? ', locked' : ''}`}
        onPress={onPress}
        hitSlop={10}
        style={[styles.abs, { left: x - disc / 2, top: y - disc / 2, width: disc, height: disc }]}
      />
      <Pressable
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        onPress={onPress}
        hitSlop={8}
        style={[
          styles.abs,
          styles.pill,
          status === 'next' && styles.pillNext,
          status === 'done' && styles.pillDone,
          status === 'locked' && styles.pillLocked,
          { left, top: y - 22 * s, width: pillWidth, height: 44 * s, borderRadius: 22 * s },
        ]}
      >
        <PillContent day={day} status={status} step={step} />
      </Pressable>
    </>
  );
});

/** The buddy, bobbing as it walks, with this month's animal friend beside it. */
function Walkers({
  buddy,
  friend,
  at,
  meeting,
  onMet,
}: {
  buddy: string;
  friend: string;
  at: OnScreen;
  meeting: boolean;
  onMet: () => void;
}) {
  const [bob] = useState(() => new Animated.Value(0));
  const [arrive] = useState(() => new Animated.Value(meeting ? 1 : 0));
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: 420, useNativeDriver: true }),
        Animated.timing(bob, { toValue: 0, duration: 420, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [bob]);
  useEffect(() => {
    if (!meeting) return;
    arrive.setValue(1);
    const run = Animated.timing(arrive, {
      toValue: 0,
      duration: 2200,
      delay: 500,
      easing: Easing.out(Easing.back(1.4)),
      useNativeDriver: true,
    });
    run.start(({ finished }) => {
      if (finished) onMet();
    });
    return () => run.stop();
    // once per meeting
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meeting]);
  const size = clamp(at.scale * 3.4, 90, 190);
  const hop = bob.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.08] });
  return (
    <View pointerEvents="none" style={[styles.abs, { left: at.x - size * 0.95, top: at.y - size * 0.92 }]}>
      <View style={styles.row}>
        <Animated.View style={{ transform: [{ translateY: hop }] }}>
          <Illustration slug={`buddy_${buddy}`} size={size} />
        </Animated.View>
        <Animated.View
          style={{
            marginLeft: -size * 0.18,
            transform: [
              { translateX: arrive.interpolate({ inputRange: [0, 1], outputRange: [0, size * 3] }) },
              {
                translateY: Animated.add(
                  bob.interpolate({ inputRange: [0, 1], outputRange: [-size * 0.06, 0] }),
                  arrive.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, -size * 0.3, 0] }),
                ),
              },
            ],
          }}
        >
          <Illustration slug={friend} size={size * 0.72} />
        </Animated.View>
      </View>
    </View>
  );
}

/**
 * The trail in 3D: a wavy sandy path through a low-poly forest, a stop for every day with its
 * "Day N" label beside it, the buddy and this month's animal friend walking together. Drag up and
 * down to walk along it; tap a stop to open the day.
 */
export function Trail3D(props: Props) {
  const { outline, themes, buddy, childId, nextDay, header, say, onFail } = props;
  const total = outline.length;
  const nextIndex = clamp(outline.findIndex((e) => e.day === nextDay), 0, total - 1);
  const walkFrom = useTrailWalk((s) => s.from);
  const clearWalk = useTrailWalk((s) => s.clear);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [t, setT] = useState(() => Math.max(0, nextIndex - 1.2));
  // Where the buddy stands, as a stop index (fractions while walking to the next day).
  const [buddyAt, setBuddyAt] = useState(() => {
    const from = walkFrom ? outline.findIndex((e) => e.day === walkFrom) : -1;
    return from >= 0 && from < nextIndex ? from : nextIndex;
  });

  const month = outline[nextIndex]?.month ?? 1;
  const friend = friendOf(month);
  const hasMet = useMonthFriends((s) => (s.met[childId] ?? []).includes(month));
  const meet = useMonthFriends((s) => s.meet);

  // Latest values for the GL loop (it runs outside React).
  const live = useRef({ t, props, nextIndex, sleeping: false });
  useEffect(() => {
    live.current = { ...live.current, t, props, nextIndex };
  });
  const gl = useRef<{ world: World; dirty: boolean } | null>(null);
  const builtAround = useRef(-1000);

  // Walk the buddy from the day just finished to the next one.
  useEffect(() => {
    if (buddyAt >= nextIndex) {
      if (walkFrom) clearWalk();
      return;
    }
    const start = buddyAt;
    const began = Date.now();
    let raf = 0;
    const step = () => {
      const f = clamp((Date.now() - began) / 1600, 0, 1);
      const eased = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
      setBuddyAt(start + (nextIndex - start) * eased);
      if (f < 1) raf = requestAnimationFrame(step);
    };
    const wait = setTimeout(() => (raf = requestAnimationFrame(step)), 600);
    return () => {
      clearTimeout(wait);
      cancelAnimationFrame(raf);
    };
    // once, when the trail opens after a finished day
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The month friend says hello the first time this month is reached.
  const meeting = !hasMet && buddyAt >= nextIndex;
  useEffect(() => {
    if (meeting) say(`${NEW_FRIEND} ${LETS_GO}`);
  }, [meeting, say]);

  // Rebuild the forest when the view has moved far enough; recolour stops when progress changes.
  useEffect(() => {
    const world = gl.current?.world;
    if (!world) return;
    const centre = Math.round(t / REBUILD_EVERY) * REBUILD_EVERY;
    if (centre !== builtAround.current) {
      builtAround.current = centre;
      world.build(centre - REBUILD_EVERY - 4, centre + REBUILD_EVERY + AHEAD + 8);
    }
    gl.current!.dirty = true;
  }, [t]);
  const doneKey = useMemo(
    () => outline.map((e, i) => statusFor(props, i)[0]).join(''),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [outline, props.isDone, props.isOpen, nextDay],
  );
  useEffect(() => {
    gl.current?.world.paintStops();
  }, [doneKey]);

  // Dragging walks along the trail, with a gentle glide after letting go.
  // A plain box (not a ref) the gesture handlers share; it is never read while rendering.
  const [motion] = useState(() => new Motion());
  useEffect(() => {
    motion.follow(t);
  }, [motion, t]);
  const [pan] = useState(() => {
    let startT = 0;
    return PanResponder.create({
      onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dy) > 8 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderGrant: () => {
        cancelAnimationFrame(motion.glide);
        startT = motion.t;
      },
      onPanResponderMove: (_e, g) => {
        // At most one update per screen frame, however fast the touch events come.
        motion.pending = clamp(startT - g.dy / PIXELS_PER_DAY, 0, total - 1);
        if (motion.moveFrame) return;
        motion.moveFrame = requestAnimationFrame(() => {
          motion.moveFrame = 0;
          setT(motion.pending);
        });
      },
      onPanResponderRelease: (_e, g) => {
        let v = (-g.vy * 1000) / PIXELS_PER_DAY; // stops per second
        let last = Date.now();
        const step = () => {
          const now = Date.now();
          const dt = (now - last) / 1000;
          last = now;
          v *= Math.pow(0.08, dt);
          if (Math.abs(v) < 0.05) return;
          setT((x) => clamp(x + v * dt, 0, total - 1));
          motion.glide = requestAnimationFrame(step);
        };
        motion.glide = requestAnimationFrame(step);
      },
    });
  });
  useEffect(
    () => () => {
      cancelAnimationFrame(motion.glide);
      cancelAnimationFrame(motion.moveFrame);
    },
    [motion],
  );

  // GL set-up and the draw loop. The loop sleeps while another screen is on top or the app is in
  // the background, and wakes when the trail is seen again.
  const stop = useRef<() => void>(() => undefined);
  const wake = useRef<() => void>(() => undefined);
  const drew = useRef(false);
  const [background, setBackground] = useState(false);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      setBackground(s !== 'active');
      // Going to the background is not a crash: do not count this start against 3D.
      if (s !== 'active' && !drew.current) void markStopped();
    });
    return () => sub.remove();
  }, []);
  const sleeping = (props.paused ?? false) || background;
  useEffect(() => {
    live.current.sleeping = sleeping;
    if (!sleeping) wake.current();
  }, [sleeping]);
  useEffect(
    () => () => {
      stop.current();
      if (!drew.current) void markStopped();
    },
    [],
  );
  const onContextCreate = (ctx: ExpoWebGLRenderingContext) => {
    try {
      let width = ctx.drawingBufferWidth;
      let height = ctx.drawingBufferHeight;
      const canvas = {
        width,
        height,
        style: {},
        clientWidth: width,
        clientHeight: height,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        getContext: () => ctx,
      } as unknown as HTMLCanvasElement;
      const renderer = new THREE.WebGLRenderer({
        canvas,
        context: ctx as unknown as WebGLRenderingContext,
        antialias: false,
        powerPreference: 'low-power',
      });
      renderer.setPixelRatio(1);
      renderer.setSize(width, height, false);
      const camera = new THREE.PerspectiveCamera(55, width / height, 0.5, 140);
      const world = createWorld({
        total,
        monthAt: (i) => live.current.props.outline[i]?.month ?? 1,
        statusOf: (i) => statusFor(live.current.props, i),
        nextIndex: () => live.current.nextIndex,
      });
      gl.current = { world, dirty: true };
      const centre = Math.round(live.current.t / REBUILD_EVERY) * REBUILD_EVERY;
      builtAround.current = centre;
      world.build(centre - REBUILD_EVERY - 4, centre + REBUILD_EVERY + AHEAD + 8);

      let raf = 0;
      let dead = false;
      let frame = 0;
      const shutDown = () => {
        dead = true;
        cancelAnimationFrame(raf);
        gl.current = null;
        try {
          world.dispose();
          renderer.dispose();
        } catch {
          // the GL context may already be gone
        }
      };
      let asleep = false;
      const draw = (time: number) => {
        if (dead) return;
        if (live.current.sleeping) {
          asleep = true;
          return;
        }
        raf = requestAnimationFrame(draw);
        frame += 1;
        if (frame % 2 === 1) return; // about 30 frames a second is plenty and saves battery
        try {
          if (ctx.drawingBufferWidth !== width || ctx.drawingBufferHeight !== height) {
            width = ctx.drawingBufferWidth;
            height = ctx.drawingBufferHeight;
            renderer.setSize(width, height, false);
          }
          poseCamera(camera, live.current.t, width / Math.max(1, height));
          world.tick(time, live.current.t);
          renderer.render(world.scene, camera);
          ctx.endFrameEXP();
          // About half a second of drawing: 3D works on this phone.
          if (frame === 30) {
            drew.current = true;
            void markWorking();
          }
        } catch (e) {
          // Errors here are outside React, so nothing else would catch them: stop and go flat.
          shutDown();
          const err = e instanceof Error ? e : new Error(String(e));
          recordError(err, 'trail3d: draw');
          void markBroken(`Drawing failed: ${err.message}`.slice(0, 200));
          onFail();
        }
      };
      raf = requestAnimationFrame(draw);
      stop.current = shutDown;
      wake.current = () => {
        if (dead || !asleep) return;
        asleep = false;
        if (gl.current) gl.current.dirty = true;
        raf = requestAnimationFrame(draw);
      };
    } catch (e) {
      const err = e instanceof Error ? e : new Error(String(e));
      recordError(err, 'trail3d: GL set-up');
      void markBroken(`3D could not start: ${err.message}`.slice(0, 200));
      onFail();
    }
  };

  // One tap handler for every label, so the labels' props stay the same between frames.
  const [pick] = useState(() => (day: number) => {
    const p = live.current.props;
    if (p.isOpen(day)) p.onOpen(day);
    else p.onLocked(day);
  });

  // Labels, buddy and animals drawn over the 3D picture.
  const project = size.w > 0 ? makeProjector(t, size.w, size.h) : null;
  const labels: ReactNode[] = [];
  if (project) {
    const first = Math.max(0, Math.floor(t) - BEHIND);
    const last = Math.min(total - 1, Math.ceil(t) + AHEAD);
    // Far ones first, so near ones sit on top.
    for (let i = last; i >= first; i -= 1) {
      const entry = outline[i];
      if (!entry) continue;
      const at = project(dayPoint(i));
      if (!at.visible) continue;
      const startsMonth = i === 0 || outline[i - 1]?.month !== entry.month;
      const animal = surpriseAnimal(entry.day);
      labels.push(
        <StopLabel
          key={entry.day}
          day={entry.day}
          status={statusFor(props, i)}
          x={Math.round(at.x)}
          y={Math.round(at.y)}
          scale={Math.round(at.scale * 2) / 2}
          side={labelSide(i)}
          monthSign={startsMonth ? `Month ${entry.month}: ${themes[entry.month] ?? ''}` : undefined}
          animal={animal}
          onPick={pick}
        />,
      );
    }
  }
  const buddyPoint = project ? project(dayPoint(buddyAt)) : null;

  return (
    <View
      testID="trail3d"
      style={styles.root}
      onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      {...pan.panHandlers}
    >
      <GLView style={StyleSheet.absoluteFill} onContextCreate={onContextCreate} />
      <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
        {labels}
        {buddyPoint?.visible ? (
          <Walkers
            buddy={buddy}
            friend={friend}
            at={buddyPoint}
            meeting={meeting}
            onMet={() => meet(childId, month)}
          />
        ) : null}
      </View>
      {header ? (
        <View style={styles.header} pointerEvents="box-none">
          {header}
        </View>
      ) : null}
      {Math.abs(t - nextIndex) > 3 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to today"
          onPress={() => setT(Math.max(0, nextIndex - 1.2))}
          style={styles.today}
        >
          <Illustration slug={`buddy_${buddy}`} size={56} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  abs: { position: 'absolute' },
  row: { flexDirection: 'row', alignItems: 'flex-end' },
  header: { position: 'absolute', left: 0, right: 0, top: 0 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surface,
    borderWidth: 3,
    borderColor: colors.ink,
  },
  pillNext: { backgroundColor: colors.primary },
  pillDone: { backgroundColor: '#E6F7EF', borderColor: colors.success },
  pillLocked: { backgroundColor: '#ECEEF1', borderColor: '#9AA0A6' },
  sign: {
    backgroundColor: '#FFE8B8',
    borderRadius: radius.md,
    borderWidth: 3,
    borderColor: '#A9714B',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    maxWidth: 220,
  },
  today: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.lg,
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.surface,
    borderWidth: 3,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
