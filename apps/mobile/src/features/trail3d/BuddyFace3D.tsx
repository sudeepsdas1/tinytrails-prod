import { GLView, type ExpoWebGLRenderingContext } from 'expo-gl';
import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import * as THREE from 'three';
import { recordError } from '@/features/analytics/analytics';
import { createMascot, isMascotKind } from './mascot';

/**
 * The buddy's face in 3D (the same figure as on the trail, head only), gently turning and
 * nodding. A small view drawn about 24 times a second, and only while it is on screen, so it
 * costs little. `onFail` lets the caller show the flat picture instead.
 */
export function BuddyFace3D({
  buddy,
  size,
  background,
  onFail,
}: {
  buddy: string;
  size: number;
  /** The screen colour behind the face. */
  background: string;
  onFail: () => void;
}) {
  const stop = useRef<() => void>(() => undefined);
  useEffect(() => () => stop.current(), []);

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
        powerPreference: 'low-power',
      });
      renderer.setPixelRatio(1);
      renderer.setSize(width, height, false);
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(background);
      scene.add(new THREE.HemisphereLight('#FFFFFF', '#C9B79A', 2.2));
      const sun = new THREE.DirectionalLight('#FFF6E0', 1.4);
      sun.position.set(-2, 4, 5);
      scene.add(sun);
      const face = createMascot(isMascotKind(buddy) ? buddy : 'bunny', { faceOnly: true, wave: false });
      scene.add(face.group);
      // Framed on the head; tall ears (the bunny's) still fit.
      const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 20);
      camera.position.set(0, 1.95, 3.4);
      camera.lookAt(0, 1.62, -0.2);

      let raf = 0;
      let last = 0;
      let dead = false;
      const draw = (time: number) => {
        if (dead) return;
        raf = requestAnimationFrame(draw);
        if (time - last < 40) return; // about 24 frames a second is plenty for a nodding face
        last = time;
        try {
          face.update(time, 0, 0, 0, 0, Math.sin(time / 1400) * 0.35);
          renderer.render(scene, camera);
          ctx.endFrameEXP();
        } catch (e) {
          stop.current();
          recordError(e instanceof Error ? e : new Error(String(e)), 'buddy face: draw');
          onFail();
        }
      };
      raf = requestAnimationFrame(draw);
      stop.current = () => {
        if (dead) return;
        dead = true;
        cancelAnimationFrame(raf);
        try {
          face.dispose();
          renderer.dispose();
        } catch {
          // the GL context may already be gone
        }
      };
    } catch (e) {
      recordError(e instanceof Error ? e : new Error(String(e)), 'buddy face: set-up');
      onFail();
    }
  };

  return (
    <View style={{ width: size, height: size }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <GLView style={{ width: size, height: size }} onContextCreate={onContextCreate} />
    </View>
  );
}
