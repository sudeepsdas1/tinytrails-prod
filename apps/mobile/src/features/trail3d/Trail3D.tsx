import { Illustration } from '@tinytrails/art';
import type { OutlineEntry } from '@tinytrails/content';
import { GLView, type ExpoWebGLRenderingContext } from 'expo-gl';
import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, AppState, PanResponder, Pressable, StyleSheet, View } from 'react-native';
import * as THREE from 'three';
import { Text } from '@/components/ui';
import { recordError } from '@/features/analytics/analytics';
import { useTrailWalk } from '@/features/trail/walk';
import { colors, fonts, spacing } from '@/theme/tokens';
import { createMascot, isMascotKind, type Mascot } from './mascot';
import { PIXELS_PER_DAY, cameraFor, clamp, dayZ, pathX } from './path';
import type { ToyModel } from './presents';
import { recordFrame } from './perf';
import { markBroken, markStopped, markWorking } from './safety';
import { createWorld, type StopStatus } from './world';

/**
 * Performance notes. Dragging the trail never re-renders React: the view position lives in a
 * plain object read by the GL loop, and the day numbers are moved by setting native animated
 * values from that loop. React renders only when the set of numbered stones changes (about once
 * per stone scrolled past) or progress changes. The forest itself is loaded piece by piece as
 * the child scrolls (see world.ts).
 */

/** Stops with a number drawn, behind and ahead of the view centre. */
const BEHIND = 2;
const AHEAD = 13;
/** Number slots, reused round-robin (more than BEHIND + AHEAD + 2, so neighbours never clash). */
const SLOT_COUNT = 20;
/** Size of a number slot before scaling, and its font size. */
const BOX = 100;
const FONT = 48;
/** Height of the top of a day stone, and its radius (see world.ts). */
const STONE_TOP = 0.34;
const STONE_RADIUS = 1.1;

interface Props {
  outline: readonly OutlineEntry[];
  themes: Record<number, string>;
  buddy: string;
  childId: string;
  nextDay: number;
  isDone: (day: number) => boolean;
  isOpen: (day: number) => boolean;
  /** The month present waiting at a stop (index, 0 = day 1), if any. */
  presentAt?: (index: number) => ToyModel | null;
  header?: ReactNode;
  /** Pixels at the top covered by the header: no day numbers are drawn there. */
  topInset?: number;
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
  camera.updateMatrixWorld();
}

/** Text colour of the day number for each kind of stone. */
const NUMBER_COLOUR: Record<StopStatus, string> = {
  done: '#1F6E43',
  next: colors.white,
  open: colors.ink,
  locked: '#6B7179',
};

/** The animated values of one number slot, and what was last sent (to skip repeats). */
class Slot {
  x = new Animated.Value(-2000);
  y = new Animated.Value(-2000);
  sx = new Animated.Value(1);
  sy = new Animated.Value(1);
  last = [-2000, -2000, 1, 1];
  set(x: number, y: number, sx: number, sy: number) {
    const l = this.last;
    if (Math.abs(l[0]! - x) > 0.3 || Math.abs(l[1]! - y) > 0.3) {
      this.x.setValue(x);
      this.y.setValue(y);
      l[0] = x;
      l[1] = y;
    }
    if (Math.abs(l[2]! - sx) > 0.004 || Math.abs(l[3]! - sy) > 0.004) {
      this.sx.setValue(sx);
      this.sy.setValue(sy);
      l[2] = sx;
      l[3] = sy;
    }
  }
  hide() {
    if (this.last[0] !== -2000) this.set(-2000, -2000, this.last[2]!, this.last[3]!);
  }
  /**
   * Hands the values to the native animation driver (a one-frame native animation does that).
   * After this, `setValue` goes straight to the native view: no React render, no JS layout.
   */
  makeNative() {
    [this.x, this.y, this.sx, this.sy].forEach((v, k) =>
      Animated.timing(v, { toValue: this.last[k]!, duration: 1, useNativeDriver: true }).start(),
    );
  }
}

/**
 * One day stone's number, painted flat on the stone, with the tap area over the stone. Its place
 * and size come from animated values set by the GL loop (no React render); it re-renders only
 * when the day it shows changes.
 */
const StopNumber = memo(function StopNumber({
  slot,
  day,
  status,
  onPick,
}: {
  slot: Slot;
  day: number;
  status: StopStatus;
  onPick: (day: number) => void;
}) {
  return (
    <Animated.View
      style={[
        styles.slot,
        {
          transform: [
            { translateX: slot.x },
            { translateY: slot.y },
            { scaleX: slot.sx },
            { scaleY: slot.sy },
          ],
        },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Day ${day}${status === 'done' ? ', done' : status === 'locked' ? ', locked' : ''}`}
        onPress={() => onPick(day)}
        style={styles.slotPress}
      >
        <Text style={[styles.number, { color: NUMBER_COLOUR[status] }]} numberOfLines={1}>
          {String(day)}
        </Text>
      </Pressable>
    </Animated.View>
  );
});

/**
 * Stands the 3D buddy at `at` (a stop index; fractions while walking). On a stop it stands on the
 * back half of the stone, so the day number in front stays readable; between stops it hops along
 * the path.
 */
function placeMascot(mascot: Mascot, time: number, at: number) {
  const off = Math.abs(at - Math.round(at));
  const onStone = 1 - clamp((off - 0.08) / 0.12, 0, 1);
  const walking = clamp(off * 8, 0, 1);
  const z = dayZ(at) - 0.6 * onStone;
  const x = pathX(z);
  const slope = (pathX(z - 0.1) - pathX(z + 0.1)) / 0.2;
  mascot.update(time, x, 0.05 + (STONE_TOP - 0.05) * onStone, z, walking, -slope * 0.5 * walking);
}

/** Everything the GL loop and the touch handlers share. Never read while rendering. */
class Motion {
  /** The view position, as a stop index. */
  t = 0;
  /** Glide speed after a fling, in stops per second. */
  v = 0;
  dragging = false;
  /** A stop to glide to (the "back to today" button), or null. */
  goal: number | null = null;
  /** When the view last moved, for drawing faster while moving. */
  movedAt = 0;
  /** The buddy's walk from a finished day to the next one. */
  walk: { from: number; to: number; began: number } | null = null;
  buddyAt = 0;
  /** Layout size of the view, in screen points. */
  w = 0;
  h = 0;
  resize(w: number, h: number) {
    this.w = w;
    this.h = h;
  }
  /** Glides back to stop `goal` (the "back to today" button). */
  glideTo(goal: number) {
    this.v = 0;
    this.goal = goal;
  }
}

/**
 * The trail in 3D: a wavy sandy path through a low-poly forest, a stone for every day with its
 * number on top, and the child's buddy, in 3D, standing on the next day's stone. Drag up and down
 * to walk along it; tap a stone to open the day.
 */
export function Trail3D(props: Props) {
  const { outline, buddy, nextDay, header, onFail } = props;
  const total = outline.length;
  const nextIndex = clamp(outline.findIndex((e) => e.day === nextDay), 0, total - 1);
  const walkFrom = useTrailWalk((s) => s.from);

  const [motion] = useState(() => {
    const m = new Motion();
    m.t = Math.max(0, nextIndex - 1.2);
    const from = walkFrom ? outline.findIndex((e) => e.day === walkFrom) : -1;
    m.buddyAt = nextIndex;
    if (from >= 0 && from < nextIndex) {
      m.buddyAt = from;
      m.walk = { from, to: nextIndex, began: Date.now() + 600 };
    }
    return m;
  });
  const [slots] = useState(() => Array.from({ length: SLOT_COUNT }, () => new Slot()));
  // The first numbered stop; the numbered window moves when the view passes a stone.
  const [first, setFirst] = useState(() => Math.max(0, Math.floor(motion.t) - BEHIND));
  const [farFromToday, setFarFromToday] = useState(false);

  // Latest values for the GL loop (it runs outside React).
  const live = useRef({ props, nextIndex, sleeping: false, first, farFromToday });
  useEffect(() => {
    live.current = { ...live.current, props, nextIndex, first, farFromToday };
  });
  const world = useRef<ReturnType<typeof createWorld> | null>(null);
  useEffect(() => {
    slots.forEach((s) => s.makeNative());
  }, [slots]);

  // Recolour the stones when progress changes.
  const doneKey = useMemo(
    () => outline.map((e, i) => statusFor(props, i)[0]).join(''),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [outline, props.isDone, props.isOpen, nextDay],
  );
  useEffect(() => {
    world.current?.paintStops();
  }, [doneKey]);

  // Dragging walks along the trail, with a gentle glide after letting go. Pulling down brings
  // the path towards the child (forward, to later days); pushing up goes back towards day 1.
  const [pan] = useState(() => {
    let startT = 0;
    return PanResponder.create({
      onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dy) > 8 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderGrant: () => {
        motion.dragging = true;
        motion.v = 0;
        motion.goal = null;
        startT = motion.t;
      },
      onPanResponderMove: (_e, g) => {
        motion.t = clamp(startT + g.dy / PIXELS_PER_DAY, 0, total - 1);
        motion.movedAt = Date.now();
      },
      onPanResponderRelease: (_e, g) => {
        motion.dragging = false;
        motion.v = (g.vy * 1000) / PIXELS_PER_DAY;
      },
      onPanResponderTerminate: () => {
        motion.dragging = false;
      },
    });
  });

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
      const w = createWorld({
        total,
        monthAt: (i) => live.current.props.outline[i]?.month ?? 1,
        statusOf: (i) => statusFor(live.current.props, i),
        nextIndex: () => live.current.nextIndex,
        presentAt: (i) => live.current.props.presentAt?.(i) ?? null,
      });
      world.current = w;
      w.focus(motion.t, true);
      let mascot: Mascot | null = null;
      try {
        mascot = createMascot(isMascotKind(buddy) ? buddy : 'bunny');
        w.scene.add(mascot.group);
      } catch (e) {
        // The trail still works without the 3D buddy.
        recordError(e instanceof Error ? e : new Error(String(e)), 'trail3d: buddy');
      }

      const v = new THREE.Vector3();
      const project = (x: number, y: number, z: number) => {
        v.set(x, y, z).project(camera);
        return { x: ((v.x + 1) / 2) * motion.w, y: ((1 - v.y) / 2) * motion.h, front: v.z < 1 };
      };
      /** Moves every number onto its stone for the current camera. */
      const placeNumbers = () => {
        const { first: from, props: p } = live.current;
        const top = (p.topInset ?? 0) + 12;
        const to = Math.min(total - 1, from + BEHIND + AHEAD);
        const shown = new Set<number>();
        for (let i = from; i <= to; i += 1) {
          const slot = slots[i % SLOT_COUNT]!;
          const z = dayZ(i);
          const x = pathX(z);
          const c = project(x, STONE_TOP, z + 0.2);
          const r = Math.abs(project(x + STONE_RADIUS, STONE_TOP, z + 0.2).x - c.x);
          // Off screen, under the header, or too far away to read.
          if (!c.front || c.y < top || c.y > motion.h + 60 || r < 14) continue;
          const squash = clamp(
            Math.abs(project(x, STONE_TOP, z + STONE_RADIUS).y - project(x, STONE_TOP, z - STONE_RADIUS).y) / (2 * r),
            0.35,
            1,
          );
          const s = (r * (String(i + 1).length >= 3 ? 0.82 : 1.05)) / FONT;
          slot.set(c.x - BOX / 2, c.y - BOX / 2, s, s * squash);
          shown.add(i % SLOT_COUNT);
        }
        slots.forEach((slot, k) => {
          if (!shown.has(k)) slot.hide();
        });
      };

      let raf = 0;
      let dead = false;
      let frame = 0;
      let lastTime = 0;
      const shutDown = () => {
        dead = true;
        cancelAnimationFrame(raf);
        world.current = null;
        try {
          w.dispose();
          mascot?.dispose();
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
        const dt = lastTime ? Math.min(0.05, (time - lastTime) / 1000) : 0;
        lastTime = time;
        frame += 1;
        try {
          // Glide after a fling, or towards "today".
          if (!motion.dragging) {
            if (motion.goal !== null) {
              motion.t += (motion.goal - motion.t) * Math.min(1, dt * 6);
              motion.movedAt = Date.now();
              if (Math.abs(motion.goal - motion.t) < 0.01) motion.goal = null;
            } else if (Math.abs(motion.v) > 0.05) {
              motion.t = clamp(motion.t + motion.v * dt, 0, total - 1);
              motion.v *= Math.pow(0.08, dt);
              motion.movedAt = Date.now();
            }
          }
          // The buddy's walk to the next day after finishing one.
          const walk = motion.walk;
          if (walk) {
            const f = clamp((Date.now() - walk.began) / 1600, 0, 1);
            const eased = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
            motion.buddyAt = walk.from + (walk.to - walk.from) * eased;
            if (f >= 1) {
              motion.walk = null;
              useTrailWalk.getState().clear();
            }
          } else motion.buddyAt = live.current.nextIndex;
          const moving = Date.now() - motion.movedAt < 250 || motion.walk !== null;
          // Load the forest around the view: one new piece per frame at most.
          w.focus(motion.t);
          // Smooth while moving; about 30 frames a second when still, to save battery.
          if (!moving && frame % 2 === 1) return;
          const began = Date.now();
          if (ctx.drawingBufferWidth !== width || ctx.drawingBufferHeight !== height) {
            width = ctx.drawingBufferWidth;
            height = ctx.drawingBufferHeight;
            renderer.setSize(width, height, false);
          }
          poseCamera(camera, motion.t, width / Math.max(1, height));
          w.tick(time, motion.t);
          if (mascot) placeMascot(mascot, time, motion.buddyAt);
          renderer.render(w.scene, camera);
          ctx.endFrameEXP();
          // React state changes only when a stone is passed or "today" goes off screen.
          const firstNow = Math.max(0, Math.floor(motion.t) - BEHIND);
          if (firstNow !== live.current.first) {
            live.current.first = firstNow;
            setFirst(firstNow);
          }
          const far = Math.abs(motion.t - live.current.nextIndex) > 3;
          if (far !== live.current.farFromToday) {
            live.current.farFromToday = far;
            setFarFromToday(far);
          }
          if (motion.w > 0) placeNumbers();
          recordFrame(time, Date.now() - began);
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
        lastTime = 0;
        raf = requestAnimationFrame(draw);
      };
    } catch (e) {
      const err = e instanceof Error ? e : new Error(String(e));
      recordError(err, 'trail3d: GL set-up');
      void markBroken(`3D could not start: ${err.message}`.slice(0, 200));
      onFail();
    }
  };

  // One tap handler for every number, so the numbers' props stay the same between renders.
  const [pick] = useState(() => (day: number) => {
    const p = live.current.props;
    if (p.isOpen(day)) p.onOpen(day);
    else p.onLocked(day);
  });

  // The numbered stones: one slot each, reused as the view moves.
  const numbers: ReactNode[] = [];
  for (let i = first; i <= Math.min(total - 1, first + BEHIND + AHEAD); i += 1) {
    const entry = outline[i];
    if (!entry) continue;
    numbers.push(
      <StopNumber
        key={i % SLOT_COUNT}
        slot={slots[i % SLOT_COUNT]!}
        day={entry.day}
        status={statusFor(props, i)}
        onPick={pick}
      />,
    );
  }

  return (
    <View
      testID="trail3d"
      style={styles.root}
      onLayout={(e) => motion.resize(e.nativeEvent.layout.width, e.nativeEvent.layout.height)}
      {...pan.panHandlers}
    >
      <GLView style={StyleSheet.absoluteFill} onContextCreate={onContextCreate} />
      <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
        {numbers}
      </View>
      {header ? (
        <View style={styles.header} pointerEvents="box-none">
          {header}
        </View>
      ) : null}
      {farFromToday ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to today"
          onPress={() => motion.glideTo(Math.max(0, live.current.nextIndex - 1.2))}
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
  header: { position: 'absolute', left: 0, right: 0, top: 0 },
  slot: { position: 'absolute', left: 0, top: 0, width: BOX, height: BOX },
  slotPress: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  number: {
    fontFamily: fonts.extrabold,
    fontSize: FONT,
    lineHeight: Math.round(FONT * 1.2),
    textAlign: 'center',
    includeFontPadding: false,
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
