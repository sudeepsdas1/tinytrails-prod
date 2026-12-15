import type { Topic } from '@tinytrails/content';
import { strList } from './params';

export interface Item {
  label: string;
  /** Curriculum picture key, e.g. "img/apple.jpg". */
  image: string;
}

export const slugify = (label: string): string =>
  label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');

const asItem = (label: string): Item => ({ label, image: `img/${slugify(label)}.jpg` });

/**
 * The pictures a topic works with: its content items, else its examples, else its target words.
 * Labels without a drawn picture show a label card, so every topic can still be played.
 */
export function itemsOf(topic: Topic): Item[] {
  if (topic.content.length > 0)
    return topic.content.map((c) => ({ label: c.label, image: c.image }));
  const words = topic.examples.length > 0 ? topic.examples : strList(topic.params, 'targets');
  return words.map(asItem);
}

/** Small deterministic random numbers, so a screen keeps its layout between renders and tests. */
export function rng(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i += 1) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled<T>(list: readonly T[], random: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const tmp = out[i] as T;
    out[i] = out[j] as T;
    out[j] = tmp;
  }
  return out;
}

/** Up to `n` items other than `not`. */
export function others(items: readonly Item[], not: string, n: number, random: () => number) {
  return shuffled(
    items.filter((i) => i.label !== not),
    random,
  ).slice(0, n);
}

/** Rough syllable count for the "tap a beat for each syllable" game. */
export function syllables(word: string): number {
  const groups = word.toLowerCase().match(/[aeiouy]+/g);
  const count = groups ? groups.length : 1;
  return Math.max(1, word.toLowerCase().endsWith('e') && count > 1 ? count - 1 : count);
}
