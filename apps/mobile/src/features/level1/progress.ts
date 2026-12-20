import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/** What a child has done inside each journey day. A day is finished when every activity is done. */
export interface DayActivity {
  /** Activity orders (1 to 8) finished. */
  done: number[];
  /** Toffees in the jar for this day, one per finished activity. */
  toffees: number;
  /** The golden toffee: given once, when the last activity is finished. */
  golden: boolean;
}

interface State {
  byChild: Record<string, Record<number, DayActivity>>;
  finish: (childId: string, day: number, order: number) => DayActivity;
  markGolden: (childId: string, day: number) => void;
  reset: (childId: string) => void;
}

const blank = (): DayActivity => ({ done: [], toffees: 0, golden: false });

export const useLevel1Progress = create<State>()(
  persist(
    (set, get) => ({
      byChild: {},
      finish: (childId, day, order) => {
        const cur = get().byChild[childId]?.[day] ?? blank();
        const next: DayActivity = cur.done.includes(order)
          ? cur
          : { ...cur, done: [...cur.done, order].sort((a, b) => a - b), toffees: cur.toffees + 1 };
        set((s) => ({
          byChild: { ...s.byChild, [childId]: { ...s.byChild[childId], [day]: next } },
        }));
        return next;
      },
      markGolden: (childId, day) =>
        set((s) => {
          const cur = s.byChild[childId]?.[day] ?? blank();
          return {
            byChild: {
              ...s.byChild,
              [childId]: { ...s.byChild[childId], [day]: { ...cur, golden: true } },
            },
          };
        }),
      reset: (childId) => set((s) => ({ byChild: { ...s.byChild, [childId]: {} } })),
    }),
    { name: 'tinytrails-level1-v1', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

const NONE: Record<number, DayActivity> = {};
export const selectDays = (childId: string | undefined) => (s: State) =>
  (childId ? s.byChild[childId] : undefined) ?? NONE;

export const dayFinished = (d: DayActivity | undefined, activityCount: number): boolean =>
  !!d && d.done.length >= activityCount;

/** Every toffee a child has earned, across all days (one per activity, plus a golden one per day). */
export const totalToffees = (days: Record<number, DayActivity>): number =>
  Object.values(days).reduce((sum, d) => sum + d.toffees + (d.golden ? 1 : 0), 0);
