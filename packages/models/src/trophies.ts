// Trophy cups for the Memories room: a gold cup on a wooden base with an emblem on the front.
import type * as THREE_NS from 'three';
import type { Kit } from './kit';

export type TrophyEmblem = 'star' | 'flame' | 'blocks' | 'abacus' | 'book' | 'note';

export function trophy(k: Kit, emblem: TrophyEmblem): THREE_NS.Group {
  const T = k.T;
  const g = k.group();
  const gold = { gloss: 1, metal: 0.7 };
  k.put(g, k.box(1.3, 0.3, 0.9, 0.08, '#B07A47', { gloss: 0.4 }), [0, -0.95, 0]);
  k.put(g, k.box(0.9, 0.25, 0.65, 0.06, '#8F5E36', { gloss: 0.4 }), [0, -0.68, 0]);
  k.put(g, k.cyl(0.12, 0.2, 0.4, '#FFD23F', gold), [0, -0.38, 0]);
  const cup = [[0, -0.2], [0.18, -0.18], [0.45, 0.05], [0.62, 0.45], [0.68, 0.85], [0.64, 0.9]].map(([x, y]) => new T.Vector2(x!, y!));
  k.put(g, new T.Mesh(new T.LatheGeometry(cup, k.seg.round * 2), k.mat('#FFD23F', { ...gold, doubleSide: true })));
  for (const s of [-1, 1]) k.put(g, k.torus(0.22, 0.06, '#FFD23F', Math.PI * 1.2, gold), [s * 0.68, 0.48, 0], [0, 0, s > 0 ? -Math.PI * 0.6 : Math.PI * 1.6]);
  // the emblem, on a white disc on the front of the cup
  const badge = k.put(g, k.group(), [0, 0.42, 0.6], [-0.1, 0, 0]);
  k.put(badge, k.cyl(0.34, 0.34, 0.06, '#FFFFFF', { gloss: 0.5 }), [0, 0, 0], [Math.PI / 2, 0, 0]);
  const e = k.put(badge, k.group(), [0, 0, 0.06], [0, 0, 0], 0.55);
  switch (emblem) {
    case 'star':
      k.put(e, k.star(0.42, 0.2, 0.06, '#F2648E', { gloss: 0.8 }));
      break;
    case 'flame':
      k.put(e, k.sphere(0.3, '#FF9F1C', { gloss: 0.6 }), [0, -0.08, 0], [0, 0, 0], [1, 1.2, 0.5]);
      k.put(e, k.cone(0.26, 0.5, '#FF9F1C', { gloss: 0.6 }), [0, 0.3, 0], [0, 0, 0], [1, 1, 0.5]);
      k.put(e, k.sphere(0.16, '#FFD23F', { gloss: 0.6 }), [0, -0.1, 0.1], [0, 0, 0], [1, 1.2, 0.5]);
      break;
    case 'blocks':
      for (const [x, y, c] of [[-0.2, -0.17, '#E8505B'], [0.2, -0.17, '#5BC0EB'], [0, 0.2, '#FFCB2E']] as [number, number, string][])
        k.put(e, k.box(0.34, 0.34, 0.2, 0.05, c, { gloss: 0.5 }), [x, y, 0]);
      break;
    case 'abacus':
      k.put(e, k.box(0.75, 0.06, 0.06, 0.02, '#B07A47'), [0, 0.32, 0]);
      k.put(e, k.box(0.75, 0.06, 0.06, 0.02, '#B07A47'), [0, -0.32, 0]);
      for (const s of [-1, 1]) k.put(e, k.box(0.06, 0.7, 0.06, 0.02, '#B07A47'), [s * 0.36, 0, 0]);
      ['#E8505B', '#55B368', '#5BC0EB'].forEach((c, row) => {
        for (let i = 0; i < 4; i++) k.put(e, k.sphere(0.065, c, { gloss: 0.7 }), [-0.24 + i * 0.13 + (row % 2) * 0.05, 0.18 - row * 0.18, 0]);
      });
      break;
    case 'book':
      // a storybook seen from the front: a blue cover, the cream page edges, a gold star
      e.scale.multiplyScalar(1.45);
      k.put(e, k.box(0.44, 0.5, 0.1, 0.03, '#FFF3D6', { gloss: 0.2 }), [0.03, -0.02, -0.02]);
      k.put(e, k.box(0.46, 0.54, 0.06, 0.04, '#3E8EDE', { gloss: 0.6 }), [0, 0, 0.04]);
      k.put(e, k.box(0.07, 0.54, 0.08, 0.03, '#2C6CB0', { gloss: 0.6 }), [-0.21, 0, 0.05]);
      k.put(e, k.star(0.14, 0.07, 0.04, '#FFD23F', { gloss: 0.8, metal: 0.3 }), [0.03, 0.02, 0.09]);
      break;
    case 'note':
      k.put(e, k.sphere(0.14, '#B57EDC', { gloss: 0.7 }), [-0.12, -0.22, 0], [0, 0, 0.4], [1.3, 1, 0.6]);
      k.put(e, k.box(0.05, 0.55, 0.05, 0.02, '#B57EDC', { gloss: 0.7 }), [0.03, 0.06, 0]);
      k.put(e, k.box(0.22, 0.06, 0.05, 0.02, '#B57EDC', { gloss: 0.7 }), [0.12, 0.3, 0], [0, 0, -0.5]);
      break;
  }
  return g;
}
