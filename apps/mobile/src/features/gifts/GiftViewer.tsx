import { Illustration } from '@tinytrails/art';
import { buildGift, disposeModel, type GiftMotion, type Three } from '@tinytrails/models';
import { GLView, type ExpoWebGLRenderingContext } from 'expo-gl';
import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, View, type GestureResponderEvent } from 'react-native';
import * as THREE from 'three';
import { Text } from '@/components/ui';
import { recordError } from '@/features/analytics/analytics';
import { playSound } from '@/features/audio/sounds';
import { colors, spacing } from '@/theme/tokens';
import { GIFT_ART } from './art.generated';
import { giftSound, type Gift } from './gifts';
import { useGiftMotion } from './motion';

const SIZE = 320;
/** Frames measured before deciding the phone is too slow for live 3D. */
const PROBE_FROM = 6;
const PROBE_TO = 36;
/** Average time per frame (ms) above which the turning picture is used instead. */
const SLOW_MS = 48;
const MOTION_MS = 1000;
const FRAME_MS = 30;

/** The same tap motions as on the shelf, in 3D: an offset and a tilt for progress p (0 to 1). */
function motion3d(motion: GiftMotion, p: number): { x: number; y: number; rz: number; ry: number } {
  const fade = 1 - p;
  const wave = (n: number) => Math.sin(p * Math.PI * n);
  switch (motion) {
    case 'bounce':
      return { x: 0, y: Math.abs(wave(3)) * 0.6 * fade, rz: 0, ry: 0 };
    case 'wiggle':
      return { x: 0, y: 0, rz: wave(4) * 0.25 * fade, ry: 0 };
    case 'hop':
      return { x: 0, y: Math.abs(wave(2)) * 0.45, rz: wave(2) * 0.1, ry: 0 };
    case 'drive':
      return { x: wave(1) * 0.9, y: 0, rz: wave(6) * 0.03, ry: 0 };
    case 'fly':
      return { x: wave(2) * 0.2, y: wave(1) * 0.8, rz: wave(2) * 0.2, ry: 0 };
    case 'spin':
      return { x: 0, y: wave(1) * 0.2, rz: 0, ry: p * Math.PI * 2 };
    case 'rock':
      return { x: 0, y: 0, rz: wave(4) * 0.22 * fade, ry: 0 };
    case 'tip':
      return { x: 0, y: 0, rz: -Math.min(1, Math.sin(p * Math.PI) * 1.6) * 0.45, ry: 0 };
  }
}

/**
 * A won gift up close. The child swipes to turn it and taps it to make it move and play its
 * sound. Live 3D (three.js on expo-gl) when the phone keeps up; if the first frames are slow or
 * 3D fails, the pre-rendered turning picture is shown instead with the same tap motion.
 */
export function GiftViewer({ gift, onClose }: { gift: Gift; onClose: () => void }) {
  const [live, setLive] = useState(true);
  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text variant="title" accessibilityRole="header" style={styles.title}>
          {gift.label}
        </Text>
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" hitSlop={12} style={styles.close}>
          <Illustration slug="back" size={44} />
        </Pressable>
      </View>
      {live ? <Live gift={gift} onSlow={() => setLive(false)} /> : <Fallback gift={gift} />}
      <Text variant="body" center color={colors.textSecondary}>
        {live ? 'Swipe to turn it. Tap to play.' : 'Tap to play.'}
      </Text>
    </View>
  );
}

function Fallback({ gift }: { gift: Gift }) {
  const { transform, play } = useGiftMotion(gift.motion);
  const art = GIFT_ART[gift.id];
  return (
    <Pressable
      onPress={() => {
        play();
        playSound(giftSound(gift));
      }}
      accessibilityRole="button"
      accessibilityLabel={`${gift.label}. Tap to play.`}
      style={styles.stage}
    >
      <Animated.View style={{ transform }}>
        {art ? <Image source={art.spin} style={styles.picture} contentFit="contain" accessible={false} /> : null}
      </Animated.View>
    </Pressable>
  );
}

function Live({ gift, onSlow }: { gift: Gift; onSlow: () => void }) {
  const stop = useRef<() => void>(() => undefined);
  const turn = useRef({ angle: -0.45, velocity: 0.004, dragging: false, start: 0 });
  const tapAt = useRef(-1);
  useEffect(() => () => stop.current(), []);

  const touch = useRef({ x: 0, y: 0, lastX: 0, lastT: 0, vx: 0 });

  // The plain touch responder (no PanResponder): drag to turn, a short touch is a tap.
  const onGrant = (e: GestureResponderEvent) => {
    const { pageX, pageY } = e.nativeEvent;
    touch.current = { x: pageX, y: pageY, lastX: pageX, lastT: Date.now(), vx: 0 };
    turn.current.dragging = true;
    turn.current.start = turn.current.angle;
    turn.current.velocity = 0;
  };
  const onMove = (e: GestureResponderEvent) => {
    const { pageX } = e.nativeEvent;
    const now = Date.now();
    const t = touch.current;
    if (now > t.lastT) t.vx = (pageX - t.lastX) / (now - t.lastT);
    t.lastX = pageX;
    t.lastT = now;
    turn.current.angle = turn.current.start + (pageX - t.x) * 0.012;
  };
  const onRelease = (e: GestureResponderEvent) => {
    const { pageX, pageY } = e.nativeEvent;
    const t = touch.current;
    turn.current.dragging = false;
    if (Math.abs(pageX - t.x) < 8 && Math.abs(pageY - t.y) < 8) {
      tapAt.current = Date.now();
      playSound(giftSound(gift));
      turn.current.velocity = 0.004;
    } else {
      // keep spinning in the swipe's direction, slowing down
      turn.current.velocity = Math.max(-0.25, Math.min(0.25, t.vx * 0.2));
    }
  };

  const onContextCreate = (ctx: ExpoWebGLRenderingContext) => {
    try {
      const width = ctx.drawingBufferWidth;
      const height = ctx.drawingBufferHeight;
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
        antialias: true,
        alpha: true,
        powerPreference: 'low-power',
      });
      renderer.setPixelRatio(1);
      renderer.setSize(width, height, false);
      renderer.setClearColor(0x000000, 0);
      renderer.toneMapping = THREE.NeutralToneMapping;
      const scene = new THREE.Scene();
      scene.add(new THREE.HemisphereLight('#FFFFFF', '#D9C3A5', 2.0));
      const key = new THREE.DirectionalLight('#FFF6E0', 2.2);
      key.position.set(-3, 5, 6);
      scene.add(key);
      const rim = new THREE.DirectionalLight('#DDEBFF', 0.9);
      rim.position.set(4, 2, -3);
      scene.add(rim);
      const model = buildGift(THREE as unknown as Three, gift.id, 'realtime') as unknown as THREE.Object3D;
      const holder = new THREE.Group();
      holder.add(model);
      scene.add(holder);
      const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 50);
      camera.position.set(0, 1.1, 6.6);
      camera.lookAt(0, 0, 0);

      let raf = 0;
      let dead = false;
      let frames = 0;
      let probeStart = 0;
      let last = 0;
      const draw = (time: number) => {
        if (dead) return;
        raf = requestAnimationFrame(draw);
        // about 30 frames a second is plenty for a toy turning slowly, and halves the work
        if (last && time - last < FRAME_MS) return;
        const dt = last ? Math.min(66, time - last) : FRAME_MS;
        last = time;
        frames++;
        if (frames === PROBE_FROM) probeStart = time;
        if (frames === PROBE_TO && (time - probeStart) / (PROBE_TO - PROBE_FROM) > SLOW_MS) {
          stop.current();
          onSlow();
          return;
        }
        try {
          const t = turn.current;
          if (!t.dragging) {
            t.angle += t.velocity * (dt / 16);
            // slow a swipe down to the gentle idle turn
            t.velocity = t.velocity * 0.95 + 0.004 * 0.05;
          }
          const since = tapAt.current < 0 ? Infinity : Date.now() - tapAt.current;
          const m = since < MOTION_MS ? motion3d(gift.motion, since / MOTION_MS) : { x: 0, y: 0, rz: 0, ry: 0 };
          holder.rotation.set(0, t.angle + m.ry, m.rz);
          holder.position.set(m.x, m.y, 0);
          renderer.render(scene, camera);
          ctx.endFrameEXP();
        } catch (e) {
          stop.current();
          recordError(e instanceof Error ? e : new Error(String(e)), 'gift viewer: draw');
          onSlow();
        }
      };
      raf = requestAnimationFrame(draw);
      stop.current = () => {
        if (dead) return;
        dead = true;
        cancelAnimationFrame(raf);
        try {
          disposeModel(model as never);
          renderer.dispose();
        } catch {
          // the GL context may already be gone
        }
      };
    } catch (e) {
      recordError(e instanceof Error ? e : new Error(String(e)), 'gift viewer: set-up');
      onSlow();
    }
  };

  return (
    <View
      style={styles.stage}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderGrant={onGrant}
      onResponderMove={onMove}
      onResponderRelease={onRelease}
      onResponderTerminate={() => {
        turn.current.dragging = false;
      }}
      accessible
      accessibilityRole="button"
      accessibilityLabel={`${gift.label}. Swipe to turn it. Tap to play.`}
    >
      <GLView style={styles.gl} onContextCreate={onContextCreate} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', gap: spacing.lg, paddingTop: spacing.lg },
  header: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, gap: spacing.md },
  title: { flex: 1 },
  close: { width: 88, height: 88, alignItems: 'center', justifyContent: 'center' },
  stage: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' },
  gl: { width: SIZE, height: SIZE },
  picture: { width: SIZE * 0.85, height: SIZE * 0.85 },
});
