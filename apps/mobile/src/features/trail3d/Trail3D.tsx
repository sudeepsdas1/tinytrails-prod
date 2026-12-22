import { Illustration } from '@tinytrails/art';
import type { OutlineEntry } from '@tinytrails/content';
import { GLView, type ExpoWebGLRenderingContext } from 'expo-gl';
import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState, PanResponder, Pressable, StyleSheet, View } from 'react-native';
import * as THREE from 'three';
import { Text } from '@/components/ui';
import { recordError } from '@/features/analytics/analytics';
import { useTrailWalk } from '@/features/trail/walk';
import { colors, fonts, spacing } from '@/theme/tokens';
import { makeProjector } from './friends';
import { createMascot, isMascotKind, type Mascot } from './mascot';
import { PIXELS_PER_DAY, cameraFor, clamp, dayZ, pathX } from './path';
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
}

/** Text colour of the day number for each kind of stone. */
const NUMBER_COLOUR: Record<StopStatus, string> = {
  done: '#1F6E43',
  next: colors.white,
  open: colors.ink,
  locked: '#6B7179',
};

/**
 * One day stone's number, painted flat on the top of the stone (squashed to match the stone's
 * perspective), and the tap area over the stone. Every prop is a rounded number or a string, so
 * `memo` skips numbers that have not moved.
 */
const StopNumber = memo(function StopNumber({
  day,
  status,
  x,
  y,
  radius: r,
  squash,
  onPick,
}: {
  day: number;
  status: StopStatus;
  x: number;
  y: number;
  /** The stone's radius on screen, in pixels (rounded). */
  radius: number;
  /** Height over width of the stone's top as seen by the camera, in steps of 0.05. */
  squash: number;
  onPick: (day: number) => void;
}) {
  const digits = String(day).length;
  const fontSize = Math.round(r * (digits >= 3 ? 0.82 : 1.05));
  const hitW = Math.max(72, r * 2.4);
  const hitH = Math.max(72, r * 2.4 * squash);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Day ${day}${status === 'done' ? ', done' : status === 'locked' ? ', locked' : ''}`}
      onPress={() => onPick(day)}
      hitSlop={6}
      style={[styles.abs, styles.stone, { left: x - hitW / 2, top: y - hitH / 2, width: hitW, height: hitH }]}
    >
      <Text
        style={[
          styles.number,
          {
            color: NUMBER_COLOUR[status],
            fontSize,
            lineHeight: Math.round(fontSize * 1.2),
            transform: [{ scaleY: squash }],
          },
        ]}
        numberOfLines={1}
      >
        {String(day)}
      </Text>
    </Pressable>
  );
});

/** Height of the top of a day stone, and its radius (see world.ts). */
const STONE_TOP = 0.34;
const STONE_RADIUS = 1.1;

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

/**
 * The trail in 3D: a wavy sandy path through a low-poly forest, a stone for every day with its
 * number on top, and the child's buddy, in 3D, standing on the next day's stone. Drag up and down
 * to walk along it; tap a stone to open the day.
 */
export function Trail3D(props: Props) {
  const { outline, buddy, nextDay, header, onFail } = props;
  const topInset = props.topInset ?? 0;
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

  // Latest values for the GL loop (it runs outside React).
  const live = useRef({ t, props, nextIndex, buddyAt, sleeping: false });
  useEffect(() => {
    live.current = { ...live.current, t, props, nextIndex, buddyAt };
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
      let mascot: Mascot | null = null;
      try {
        mascot = createMascot(isMascotKind(buddy) ? buddy : 'bunny');
        world.scene.add(mascot.group);
      } catch (e) {
        // The trail still works without the 3D buddy.
        recordError(e instanceof Error ? e : new Error(String(e)), 'trail3d: buddy');
      }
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
          if (mascot) placeMascot(mascot, time, live.current.buddyAt);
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

  // Day numbers drawn on the stones, over the 3D picture.
  const project = size.w > 0 ? makeProjector(t, size.w, size.h) : null;
  const numbers: ReactNode[] = [];
  if (project) {
    const first = Math.max(0, Math.floor(t) - BEHIND);
    const last = Math.min(total - 1, Math.ceil(t) + AHEAD);
    // Far ones first, so near ones sit on top.
    for (let i = last; i >= first; i -= 1) {
      const entry = outline[i];
      if (!entry) continue;
      const z = dayZ(i);
      const x = pathX(z);
      const centre = project({ x, y: STONE_TOP, z: z + 0.2 });
      if (!centre.visible || centre.y < topInset + 12) continue;
      const side = project({ x: x + STONE_RADIUS, y: STONE_TOP, z: z + 0.2 });
      const front = project({ x, y: STONE_TOP, z: z + STONE_RADIUS });
      const back = project({ x, y: STONE_TOP, z: z - STONE_RADIUS });
      const r = Math.abs(side.x - centre.x);
      if (r < 7) continue; // too far away to read
      const squash = clamp(Math.round((Math.abs(front.y - back.y) / (2 * r)) * 20) / 20, 0.35, 1);
      numbers.push(
        <StopNumber
          key={entry.day}
          day={entry.day}
          status={statusFor(props, i)}
          x={Math.round(centre.x)}
          y={Math.round(centre.y)}
          radius={Math.round(r)}
          squash={squash}
          onPick={pick}
        />,
      );
    }
  }

  return (
    <View
      testID="trail3d"
      style={styles.root}
      onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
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
  header: { position: 'absolute', left: 0, right: 0, top: 0 },
  stone: { alignItems: 'center', justifyContent: 'center' },
  number: { fontFamily: fonts.extrabold, textAlign: 'center', includeFontPadding: false },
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
