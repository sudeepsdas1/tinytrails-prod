import { storyItems, type StoryItem } from '@tinytrails/content';
import { STORY_ART, type StoryArt } from './art.generated';

/** A little moving touch laid over a scene picture (drawn by the app, not baked in). */
export type SceneEffect = 'zzz' | 'twinkle' | 'hearts' | 'sparkles' | 'dust';

interface Staging {
  /** Scenes (1-based) where the child's own buddy joins in, bottom left. */
  buddy?: number[];
  effects?: Record<number, SceneEffect>;
}

/**
 * How the app stages each item's pictures. "The buddy" in a scene description is the child's
 * chosen buddy, so it is laid over the picture rather than drawn into it.
 */
const STAGING: Record<string, Staging> = {
  'rhyme-twinkle': {
    buddy: [1, 6],
    effects: { 1: 'twinkle', 2: 'twinkle', 3: 'twinkle', 4: 'sparkles', 5: 'twinkle', 6: 'twinkle' },
  },
  'story-lion-mouse': { effects: { 1: 'zzz', 5: 'dust', 6: 'sparkles', 7: 'hearts' } },
  'rhyme-sugar-secret': { effects: { 1: 'sparkles', 4: 'hearts', 5: 'hearts' } },
};

export const sceneEffect = (id: string, scene: number): SceneEffect | null =>
  STAGING[id]?.effects?.[scene] ?? null;

export const buddyInScene = (id: string, scene: number): boolean =>
  STAGING[id]?.buddy?.includes(scene) ?? false;

export interface ShelfItem {
  item: StoryItem;
  art: StoryArt;
}

/** The items that can play now (their pictures are in the app), rhymes first, as written. */
export function playableItems(art: Record<string, StoryArt> = STORY_ART): ShelfItem[] {
  return storyItems
    .filter((item) => art[item.id] && art[item.id].scenes.length === item.scenes.length)
    .map((item) => ({ item, art: art[item.id] }));
}

/** How many more items are written and waiting for their pictures. */
export const comingSoonCount = (art: Record<string, StoryArt> = STORY_ART): number =>
  storyItems.length - playableItems(art).length;

/** The lines spoken over each scene, in order. */
export function sceneLines(item: StoryItem): string[][] {
  return item.scenes.map((s) => s.lines.map((n) => item.lines[n - 1]).filter(Boolean));
}

/**
 * Lines as the voice says them: quotation marks around speech are for reading, not for the voice
 * (the recorded voice keys on the words).
 */
export const spokenText = (line: string): string => line.replace(/["“”]/g, '').replace(/^'|'$/g, '').trim();
