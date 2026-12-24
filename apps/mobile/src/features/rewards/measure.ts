import type { ComponentRef } from 'react';
import type { View } from 'react-native';
import type { Point } from './ToffeeFlight';

/** What a ref on a <View> holds. */
export type ViewHandle = ComponentRef<typeof View>;

const box = (v: ViewHandle) =>
  new Promise<{ x: number; y: number; w: number; h: number } | null>((resolve) => {
    let done = false;
    // measureInWindow never answers in some test renderers; give up after a moment.
    const id = setTimeout(() => !done && resolve(null), 300);
    v.measureInWindow((x, y, w, h) => {
      done = true;
      clearTimeout(id);
      resolve(Number.isFinite(x) && w > 0 ? { x, y, w, h } : null);
    });
  });

/** The centre of `target`, in the coordinates of `container` (null if either can't be measured). */
export async function centreWithin(target: ViewHandle | null, container: ViewHandle | null): Promise<Point | null> {
  if (!target || !container) return null;
  const [t, c] = await Promise.all([box(target), box(container)]);
  if (!t || !c) return null;
  return { x: t.x - c.x + t.w / 2, y: t.y - c.y + t.h / 2 };
}
