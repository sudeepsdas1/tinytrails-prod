import type { OutlineEntry } from '@tinytrails/content';
import { GLView, type ExpoWebGLRenderingContext } from 'expo-gl';
import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, AppState, PanResponder, Pressable, StyleSheet, View } from 'react-native';
import * as THREE from 'three';
import { Text } from '@/components/ui';
import { recordError } from '@/features/analytics/analytics';
import { GIFT_EVERY } from '@/features/gifts/gifts';
import { GIFT_BASE, TrailGift } from '@/features/trail/TrailGift';
import { useTrailWalk } from '@/features/trail/walk';
import type { ViewHandle } from '@/features/rewards/measure';
import { colors, fonts } from '@/theme/tokens';
import { createMascot, isMascotKind, type Mascot } from './mascot';
import { PIXELS_PER_DAY, cameraFor, clamp, dayZ, labelSide, pathX } from './path';
import { recordFrame, recordStartup, setTrailLite, trailLite } from './perf';
import { markBroken, markStarting, markStopped, markWorking } from './safety';
import { MONTH_PALETTES, createWorld, type StopStatus } from './world';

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
/** Average drawing time (ms) above which the trail switches to light mode. */
const LITE_ABOVE_MS = 12;
/** Gift pictures beside every 10th stone: slots reused as the view moves, and their size. */
const GIFT_SLOTS = 3;
const GIFT_BOX = 120;
/** How far from the middle of the path a gift stands (world units, on the open side). */
const GIFT_SIDE = 2.4;
/** A touch that moves less than this (dp) is a tap, not a drag (a drag starts past 8). */
const TAP_SLOP = 8;
/** Smallest tap area round a stone (dp), so far-away stones can still be tapped. */
const MIN_HIT = 30;

/**
 * expo-gl's bufferSubData ignores the "part of the source" arguments three.js passes for a
 * partial upload, so it would send the wrong bytes. This passes a view of just that part instead
 * (expo-gl honours a view's offset). Returns false if the context could not be patched; the
 * world then uploads whole buffers, as before.
 */
function patchPartialUploads(ctx: ExpoWebGLRenderingContext): boolean {
  type Upload = (target: number, offset: number, src: ArrayBufferView, srcOffset?: number, length?: number) => void;
  try {
    const gl = ctx as unknown as { bufferSubData: Upload };
    const real: Upload = gl.bufferSubData.bind(gl);
    const patched: Upload = (target, offset, src, srcOffset, length) => {
      if (srcOffset === undefined || !(src instanceof Float32Array || src instanceof Uint16Array || src instanceof Uint32Array))
        return real(target, offset, src);
      return real(target, offset, length ? src.subarray(srcOffset, srcOffset + length) : src.subarray(srcOffset));
    };
    gl.bufferSubData = patched;
    return gl.bufferSubData === patched;
  } catch {
    return false;
  }
}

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

/** The gift beside a 10th stone, placed and sized by the GL loop like the numbers. */
const GiftSlot = memo(function GiftSlot({
  slot,
  day,
  won,
  onPick,
}: {
  slot: Slot;
  day: number;
  won: boolean;
  onPick: (day: number) => void;
}) {
  return (
    <Animated.View
      style={[
        styles.gift,
        { transform: [{ translateX: slot.x }, { translateY: slot.y }, { scaleX: slot.sx }, { scaleY: slot.sy }] },
      ]}
    >
      <TrailGift day={day} won={won} size={GIFT_BOX} onPress={onPick} />
    </Animated.View>
  );
});

/** A place on screen that opens a day when tapped (a stone or a gift), as an ellipse. */
interface Hit {
  day: number;
  x: number;
  y: number;
  rx: number;
  ry: number;
}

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
  /** When the view last moved, for drawing faster while moving. */
  movedAt = 0;
  /** The buddy's walk from a finished day to the next one. */
  walk: { from: number; to: number; began: number } | null = null;
  /** A walk to start when the trail is drawn again (the day was finished on another screen). */
  pendingWalk: number | null = null;
  buddyAt = 0;
  /** Where the view is gliding to by itself (following the buddy), if anywhere. */
  aim: number | null = null;
  /** A day was just opened: draw nothing until then, so the day screen opens quickly. */
  holdUntil = 0;
  /** Where the stones and gifts are on screen, for taps that miss their buttons. */
  hits: Hit[] = [];
  /** Layout size of the view, and its place in the window, in screen points. */
  w = 0;
  h = 0;
  ox = 0;
  oy = 0;
  resize(w: number, h: number) {
    this.w = w;
    this.h = h;
  }
  /** The buddy waits on the finished day and walks on when the trail is drawn again. */
  queueWalk(from: number) {
    this.pendingWalk = from;
    this.buddyAt = from;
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
    m.buddyAt = nextIndex;
    return m;
  });
  // A day was just finished: the buddy walks from it to the next one when the trail is seen
  // again (the trail stays open under the day screen, so this can happen after it is built).
  useEffect(() => {
    if (walkFrom === null) return;
    const from = outline.findIndex((e) => e.day === walkFrom);
    if (from < 0) return;
    motion.queueWalk(from);
  }, [walkFrom, outline, motion]);
  const [slots] = useState(() => Array.from({ length: SLOT_COUNT }, () => new Slot()));
  const [giftSlots] = useState(() => Array.from({ length: GIFT_SLOTS }, () => new Slot()));
  // The first numbered stop; the numbered window moves when the view passes a stone.
  const [first, setFirst] = useState(() => Math.max(0, Math.floor(motion.t) - BEHIND));

  // Latest values for the GL loop (it runs outside React).
  const live = useRef({ props, nextIndex, sleeping: false, first });
  useEffect(() => {
    live.current = { ...live.current, props, nextIndex, first };
  });
  const world = useRef<ReturnType<typeof createWorld> | null>(null);
  const root = useRef<ViewHandle>(null);
  useEffect(() => {
    slots.forEach((s) => s.makeNative());
    giftSlots.forEach((s) => s.makeNative());
  }, [slots, giftSlots]);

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
  // One tap handler for every stone and gift, so their props stay the same between renders.
  // A second tap while a day is opening is ignored (it would open the day twice).
  const [onPick] = useState(() => (day: number) => {
    const p = live.current.props;
    if (!p.isOpen(day)) {
      p.onLocked(day);
      return;
    }
    if (Date.now() < motion.holdUntil) return;
    motion.holdUntil = Date.now() + 1500;
    p.onOpen(day);
  });

  // A touch that no button took (between stones, the side of a stone, a far-away stone) is
  // caught here too: if it hardly moves it is a tap, and opens the nearest stone or gift under it.
  const [pan] = useState(() => {
    let startT = 0;
    const tapAt = (px: number, py: number) => {
      const x = px - motion.ox;
      const y = py - motion.oy;
      let best: Hit | null = null;
      let bestD = 1;
      for (const h of motion.hits) {
        const d = ((x - h.x) / h.rx) ** 2 + ((y - h.y) / h.ry) ** 2;
        if (d <= bestD) {
          best = h;
          bestD = d;
        }
      }
      if (best) onPick(best.day);
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dy) > 8 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderGrant: () => {
        motion.dragging = true;
        motion.v = 0;
        motion.aim = null;
        startT = motion.t;
      },
      onPanResponderMove: (_e, g) => {
        motion.t = clamp(startT + g.dy / PIXELS_PER_DAY, 0, total - 1);
        motion.movedAt = Date.now();
      },
      onPanResponderRelease: (_e, g) => {
        motion.dragging = false;
        if (Math.abs(g.dx) < TAP_SLOP && Math.abs(g.dy) < TAP_SLOP) {
          motion.t = startT;
          tapAt(g.x0, g.y0);
          return;
        }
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
    // A day opened before 3D had drawn is not a crash either: if the app is closed from that day,
    // the next launch must not count it against 3D. Starting again counts again.
    if (!drew.current) void (sleeping ? markStopped() : markStarting());
  }, [sleeping]);
  useEffect(
    () => () => {
      stop.current();
      if (!drew.current) void markStopped();
    },
    [],
  );

  // A sky-coloured cover while the forest is built and the first pictures drawn; it fades away
  // once the trail is ready (so the child never sees the forest pop in).
  const [cover] = useState(() => new Animated.Value(1));
  const [covered, setCovered] = useState(true);
  const reveal = () =>
    Animated.timing(cover, { toValue: 0, duration: 280, useNativeDriver: true }).start(() => setCovered(false));
  const coverColour = MONTH_PALETTES[outline[nextIndex]?.month ?? 1]?.sky ?? MONTH_PALETTES[1]!.sky;

  const onContextCreate = (ctx: ExpoWebGLRenderingContext) => {
    // Opening is timed (Grown-ups > Testing tools): total, and the longest stretch the app froze.
    const openedAt = Date.now();
    const steps: string[] = [];
    let stepAt = openedAt;
    const step = (name: string) => {
      const now = Date.now();
      steps.push(`${name} ${now - stepAt}`);
      stepAt = now;
    };
    try {
      const partial = patchPartialUploads(ctx);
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
      // Reading shader logs makes the JS thread wait for the graphics thread; skip it.
      renderer.debug.checkShaderErrors = false;
      renderer.setPixelRatio(1);
      renderer.setSize(width, height, false);
      const camera = new THREE.PerspectiveCamera(55, width / height, 0.5, 140);
      step('renderer');
      const w = createWorld({
        total,
        monthAt: (i) => live.current.props.outline[i]?.month ?? 1,
        statusOf: (i) => statusFor(live.current.props, i),
        nextIndex: () => live.current.nextIndex,
        partialUploads: partial,
      });
      world.current = w;
      let lite = trailLite();
      w.setLite(lite);
      // Only the nearest piece now; the rest come one per frame behind the cover.
      w.focus(motion.t);
      step('forest');
      // The buddy is built in the first frame after this, so set-up is split into two shorter
      // pauses instead of one long one.
      let mascot: Mascot | null = null;
      let mascotTried = false;
      const addMascot = () => {
        mascotTried = true;
        try {
          mascot = createMascot(isMascotKind(buddy) ? buddy : 'bunny', { headOnly: true });
          w.scene.add(mascot.group);
        } catch (e) {
          // The trail still works without the 3D buddy.
          recordError(e instanceof Error ? e : new Error(String(e)), 'trail3d: buddy');
        }
      };
      // The first picture of each kind of thing compiles its shader, and the app waits for it.
      // All at once that was a pause of more than half a second, so the scene is shown one part
      // per frame behind the cover instead: each frame waits for one shader at most, and taps
      // are answered in between. (Later pieces of forest and presents reuse these shaders.)
      const toReveal = w.scene.children.filter((c) => !(c instanceof THREE.Light) && c.visible);
      for (const c of toReveal) c.visible = false;

      const v = new THREE.Vector3();
      const project = (x: number, y: number, z: number) => {
        v.set(x, y, z).project(camera);
        return { x: ((v.x + 1) / 2) * motion.w, y: ((1 - v.y) / 2) * motion.h, front: v.z < 1 };
      };
      /**
       * Moves every number onto its stone, and every gift beside its stone, for the current
       * camera; and notes where they all are, for taps.
       */
      const placeNumbers = () => {
        const { first: from, props: p } = live.current;
        const top = (p.topInset ?? 0) + 12;
        const to = Math.min(total - 1, from + BEHIND + AHEAD);
        const shown = new Set<number>();
        const giftsShown = new Set<number>();
        const hits: Hit[] = [];
        for (let i = from; i <= to; i += 1) {
          const day = p.outline[i]?.day ?? i + 1;
          const z = dayZ(i);
          const x = pathX(z);
          const c = project(x, STONE_TOP, z + 0.2);
          const r = Math.abs(project(x + STONE_RADIUS, STONE_TOP, z + 0.2).x - c.x);
          // Off screen or under the header.
          if (!c.front || c.y < top || c.y > motion.h + 60) continue;
          const squash = clamp(
            Math.abs(project(x, STONE_TOP, z + STONE_RADIUS).y - project(x, STONE_TOP, z - STONE_RADIUS).y) / (2 * r),
            0.35,
            1,
          );
          // The whole stone, its side and a little round it open the day.
          hits.push({ day, x: c.x, y: c.y + r * squash * 0.3, rx: Math.max(r * 1.35, MIN_HIT), ry: Math.max(r * squash * 1.9, MIN_HIT) });
          // The gift on every 10th day, on the open side of the stone.
          if (day % GIFT_EVERY === 0) {
            const g = project(x + labelSide(i) * GIFT_SIDE, 0, z + 0.3);
            const gs = clamp((r * 3) / GIFT_BOX, 0.3, 1.25);
            if (g.front && g.y > top + 20 && r >= 8) {
              const k = (day / GIFT_EVERY) % GIFT_SLOTS;
              // Centred on the ground point, then raised so the toy's base stands on it.
              const cy = g.y - (GIFT_BASE - 0.5) * GIFT_BOX * gs;
              giftSlots[k]!.set(g.x - GIFT_BOX / 2, cy - GIFT_BOX / 2, gs, gs);
              giftsShown.add(k);
              hits.push({ day, x: g.x, y: cy, rx: Math.max(GIFT_BOX * gs * 0.32, MIN_HIT), ry: Math.max(GIFT_BOX * gs * 0.32, MIN_HIT) });
            }
          }
          // Too far away to read: no number, but the stone can still be tapped.
          if (r < 14) continue;
          const s = (r * (String(day).length >= 3 ? 0.82 : 1.05)) / FONT;
          slots[i % SLOT_COUNT]!.set(c.x - BOX / 2, c.y - BOX / 2, s, s * squash);
          shown.add(i % SLOT_COUNT);
        }
        slots.forEach((slot, k) => {
          if (!shown.has(k)) slot.hide();
        });
        giftSlots.forEach((slot, k) => {
          if (!giftsShown.has(k)) slot.hide();
        });
        motion.hits = hits;
      };

      let raf = 0;
      let dead = false;
      let frame = 0;
      let painted = 0;
      let lastTime = 0;
      let placedFor = '';
      // Opening: building the forest behind the cover, until the first full pictures are drawn.
      let warming = true;
      let longest = Date.now() - openedAt;
      let pictures = 0;
      let slowestPicture = 0;
      // Average drawing time, to switch to light mode on slow phones.
      let average = 0;
      let measured = 0;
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

      /** Draws one picture for the current view, and moves the numbers if the view moved. */
      const paint = (time: number) => {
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
        painted += 1;
        // React state changes only when a stone is passed or "today" goes off screen.
        const firstNow = Math.max(0, Math.floor(motion.t) - BEHIND);
        if (firstNow !== live.current.first) {
          live.current.first = firstNow;
          setFirst(firstNow);
        }
        // The numbers need moving only when the view moved (not while the forest just sways).
        const placeKey = `${motion.t}|${motion.w}|${motion.h}|${firstNow}|${live.current.props.topInset ?? 0}`;
        if (motion.w > 0 && placeKey !== placedFor) {
          placedFor = placeKey;
          placeNumbers();
        }
        // About half a second of drawing: 3D works on this phone.
        if (painted === 30) {
          drew.current = true;
          void markWorking();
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
        try {
          const began = Date.now();
          if (warming) {
            // One piece of forest per frame, so the app keeps answering taps while it opens.
            if (!mascotTried) {
              addMascot();
              steps.push(`buddy ${Date.now() - began}`);
              longest = Math.max(longest, Date.now() - began);
              return;
            }
            const more = w.focus(motion.t);
            const part = toReveal.shift();
            if (part) part.visible = true;
            const p0 = Date.now();
            paint(time);
            pictures += 1;
            slowestPicture = Math.max(slowestPicture, Date.now() - p0);
            longest = Math.max(longest, Date.now() - began);
            if (!more && toReveal.length === 0) {
              warming = false;
              steps.push(`${pictures} pictures, slowest ${slowestPicture}`);
              recordStartup(Date.now() - openedAt, longest, steps.join(', '));
              reveal();
            }
            return;
          }
          // A day is opening: leave the phone free for it.
          if (Date.now() < motion.holdUntil) return;
          frame += 1;
          // A day finished on another screen: walk the buddy on, and follow it.
          if (motion.pendingWalk !== null) {
            const from = motion.pendingWalk;
            const to = live.current.nextIndex;
            motion.pendingWalk = null;
            if (from < to) {
              motion.walk = { from, to, began: Date.now() + 500 };
              motion.aim = Math.max(0, to - 1.2);
            } else useTrailWalk.getState().clear();
          }
          // Gliding by itself towards the buddy.
          if (motion.aim !== null && !motion.dragging) {
            const d = motion.aim - motion.t;
            motion.t = Math.abs(d) < 0.01 ? motion.aim : motion.t + d * Math.min(1, dt * 3);
            if (motion.t === motion.aim) motion.aim = null;
            motion.movedAt = Date.now();
          }
          // Glide after a fling.
          if (!motion.dragging && Math.abs(motion.v) > 0.05) {
            motion.t = clamp(motion.t + motion.v * dt, 0, total - 1);
            motion.v *= Math.pow(0.08, dt);
            motion.movedAt = Date.now();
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
          // Every frame while moving (every other one in light mode). While still, the forest
          // only sways, so 20 frames a second (15 in light mode) is plenty and leaves the JS
          // thread free for taps.
          const every = moving ? (lite ? 2 : 1) : lite ? 4 : 3;
          if (frame % every !== 0) return;
          const drawFrom = Date.now();
          paint(time);
          const ms = Date.now() - drawFrom;
          // Slow phone: switch to light mode once the average is clearly over budget.
          if (!lite) {
            average = measured === 0 ? ms : average * 0.92 + ms * 0.08;
            measured += 1;
            if (measured > 60 && average > LITE_ABOVE_MS) {
              lite = true;
              setTrailLite(true);
              w.setLite(true);
            }
          }
          recordFrame(time, Date.now() - began);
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
        onPick={onPick}
      />,
    );
  }
  // The gifts beside every 10th stone in view.
  const gifts: ReactNode[] = [];
  for (let i = first; i <= Math.min(total - 1, first + BEHIND + AHEAD); i += 1) {
    const day = outline[i]?.day;
    if (!day || day % GIFT_EVERY !== 0) continue;
    const k = (day / GIFT_EVERY) % GIFT_SLOTS;
    gifts.push(<GiftSlot key={`gift${k}`} slot={giftSlots[k]!} day={day} won={props.isDone(day)} onPick={onPick} />);
  }

  return (
    <View
      ref={root}
      testID="trail3d"
      style={styles.root}
      onLayout={(e) => {
        motion.resize(e.nativeEvent.layout.width, e.nativeEvent.layout.height);
        root.current?.measureInWindow((x, y) => {
          motion.ox = x;
          motion.oy = y;
        });
      }}
      {...pan.panHandlers}
    >
      <GLView style={StyleSheet.absoluteFill} onContextCreate={onContextCreate} />
      <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
        {gifts}
        {numbers}
      </View>
      {covered ? (
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { backgroundColor: coverColour, opacity: cover }]}
        />
      ) : null}
      {header ? (
        <View style={styles.header} pointerEvents="box-none">
          {header}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  header: { position: 'absolute', left: 0, right: 0, top: 0 },
  slot: { position: 'absolute', left: 0, top: 0, width: BOX, height: BOX },
  gift: { position: 'absolute', left: 0, top: 0, width: GIFT_BOX, height: GIFT_BOX },
  slotPress: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  number: {
    fontFamily: fonts.extrabold,
    fontSize: FONT,
    lineHeight: Math.round(FONT * 1.2),
    textAlign: 'center',
    includeFontPadding: false,
  },
});
