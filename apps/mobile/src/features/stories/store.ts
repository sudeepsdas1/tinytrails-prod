import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/** One child's record of a rhyme or story. */
export interface StoryRecord {
  /** Times watched to the end. */
  times: number;
  /** The end question was answered (earns one toffee, the first time only). */
  answered: boolean;
}

/**
 * Which rhymes and stories each child has finished, kept on the phone only (no server table yet).
 * Each item's end question gives one toffee the first time, so replays cannot pile up toffees.
 */
interface State {
  records: Record<string, Record<string, StoryRecord>>;
  /** Watched to the end. */
  finish: (childId: string, itemId: string) => void;
  /** Answered the end question; returns true if this earned the item's toffee. */
  answer: (childId: string, itemId: string) => boolean;
  reset: (childId: string) => void;
}

const EMPTY: StoryRecord = { times: 0, answered: false };

export const useStoryStore = create<State>()(
  persist(
    (set, get) => ({
      records: {},
      finish: (childId, itemId) =>
        set((s) => {
          const mine = s.records[childId] ?? {};
          const cur = mine[itemId] ?? EMPTY;
          return { records: { ...s.records, [childId]: { ...mine, [itemId]: { ...cur, times: cur.times + 1 } } } };
        }),
      answer: (childId, itemId) => {
        const cur = get().records[childId]?.[itemId] ?? EMPTY;
        if (cur.answered) return false;
        set((s) => {
          const mine = s.records[childId] ?? {};
          return { records: { ...s.records, [childId]: { ...mine, [itemId]: { ...cur, answered: true } } } };
        });
        return true;
      },
      reset: (childId) => set((s) => ({ records: { ...s.records, [childId]: {} } })),
    }),
    { name: 'tinytrails-stories-v1', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

const NONE: Record<string, StoryRecord> = {};
export const selectStoryRecords = (childId: string | undefined) => (s: State) =>
  (childId ? s.records[childId] : undefined) ?? NONE;

/** Toffees won from end questions (one per item). */
export const storyToffees = (records: Record<string, StoryRecord>): number =>
  Object.values(records).filter((r) => r.answered).length;

/** Story star: a story watched to the end. Rhyme star: a rhyme watched to the end. */
export function storyStars(records: Record<string, StoryRecord>): { storyStar: boolean; rhymeStar: boolean } {
  const done = Object.entries(records).filter(([, r]) => r.times > 0).map(([id]) => id);
  return {
    storyStar: done.some((id) => id.startsWith('story-')),
    rhymeStar: done.some((id) => id.startsWith('rhyme-')),
  };
}
