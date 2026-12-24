import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/** One finished game: which activity (the original, for a revision replay) and its wrong taps. */
export interface Try {
  a: string;
  m: number;
}

/** Tries kept per child: plenty for "the last two tries" of every item. */
const KEEP = 600;

/**
 * How each finished game went, kept on the phone only (no names, no free text). The Learning
 * progress page reads it to tell which skills were practised well.
 */
interface State {
  tries: Record<string, Try[]>;
  record: (childId: string, activityId: string, misses: number) => void;
  reset: (childId: string) => void;
}

export const usePracticeStore = create<State>()(
  persist(
    (set) => ({
      tries: {},
      record: (childId, activityId, misses) =>
        set((s) => {
          const mine = [...(s.tries[childId] ?? []), { a: activityId, m: Math.max(0, Math.round(misses)) }];
          return { tries: { ...s.tries, [childId]: mine.slice(-KEEP) } };
        }),
      reset: (childId) => set((s) => ({ tries: { ...s.tries, [childId]: [] } })),
    }),
    { name: 'tinytrails-practice-v1', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

const NONE: Try[] = [];
export const selectTries = (childId: string | undefined) => (s: State) =>
  (childId ? s.tries[childId] : undefined) ?? NONE;
