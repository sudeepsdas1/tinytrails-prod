import AsyncStorage from '@react-native-async-storage/async-storage';
import * as THREE from 'three';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { cameraFor, type Point3 } from './path';

/**
 * Each month an animal friend joins the child's buddy on the trail. The first time a child reaches
 * a month, the friend runs in from the trees to meet the buddy; after that they walk together.
 */
export const MONTH_FRIENDS = [
  'rabbit',
  'duck',
  'hedgehog',
  'frog',
  'giraffe',
  'penguin',
  'monkey',
  'turtle',
  'sheep',
  'camel',
  'pig',
  'cow',
] as const;

export const friendOf = (month: number): string =>
  MONTH_FRIENDS[(Math.max(1, month) - 1) % MONTH_FRIENDS.length] ?? 'rabbit';

interface MetState {
  met: Record<string, number[]>;
  meet: (childId: string, month: number) => void;
}

export const useMonthFriends = create<MetState>()(
  persist(
    (set) => ({
      met: {},
      meet: (childId, month) =>
        set((s) => {
          const had = s.met[childId] ?? [];
          return had.includes(month) ? s : { met: { ...s.met, [childId]: [...had, month] } };
        }),
    }),
    { name: 'tinytrails-friends-v1', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

export interface OnScreen {
  x: number;
  y: number;
  /** Screen pixels per world unit at that depth (things further away are drawn smaller). */
  scale: number;
  /** Distance from the camera; larger is further. */
  depth: number;
  visible: boolean;
}

/**
 * Turns world points into screen points for the view centred on stop `t`, so the tappable day
 * labels, the buddy and the animals can be drawn over the 3D picture. Needs no GL.
 */
export function makeProjector(t: number, width: number, height: number) {
  const aspect = width / Math.max(1, height);
  const pose = cameraFor(t, aspect);
  const camera = new THREE.PerspectiveCamera(pose.fov, aspect, 0.5, 140);
  camera.position.set(pose.position.x, pose.position.y, pose.position.z);
  camera.lookAt(pose.target.x, pose.target.y, pose.target.z);
  camera.updateMatrixWorld();
  camera.updateProjectionMatrix();
  const v = new THREE.Vector3();
  const up = new THREE.Vector3();
  return (p: Point3): OnScreen => {
    v.set(p.x, p.y, p.z);
    const depth = v.distanceTo(camera.position);
    v.project(camera);
    up.set(p.x, p.y + 1, p.z).project(camera);
    const x = ((v.x + 1) / 2) * width;
    const y = ((1 - v.y) / 2) * height;
    const scale = Math.abs(((up.y - v.y) / 2) * height);
    const visible = v.z > -1 && v.z < 1 && y > -80 && y < height + 80 && x > -200 && x < width + 200;
    return { x, y, scale, depth, visible };
  };
}
