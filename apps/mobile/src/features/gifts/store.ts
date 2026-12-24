import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/**
 * Which gift boxes each child has opened (by the journey day that won them). A gift is won when
 * its day is finished; it stays in its box, waiting on the shelf, until the child opens it.
 */
interface State {
  opened: Record<string, number[]>;
  open: (childId: string, day: number) => void;
  reset: (childId: string) => void;
}

export const useGiftStore = create<State>()(
  persist(
    (set) => ({
      opened: {},
      open: (childId, day) =>
        set((s) => {
          const cur = s.opened[childId] ?? [];
          return cur.includes(day) ? s : { opened: { ...s.opened, [childId]: [...cur, day].sort((a, b) => a - b) } };
        }),
      reset: (childId) => set((s) => ({ opened: { ...s.opened, [childId]: [] } })),
    }),
    { name: 'tinytrails-gifts-v1', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

const NONE: number[] = [];
export const selectOpened = (childId: string | undefined) => (s: State) =>
  (childId ? s.opened[childId] : undefined) ?? NONE;
