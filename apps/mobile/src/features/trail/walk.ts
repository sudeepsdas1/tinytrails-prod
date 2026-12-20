import { create } from 'zustand';

/** Set when a day is finished, so the trail can walk the buddy from that day to the next. */
export const useTrailWalk = create<{
  from: number | null;
  start: (day: number) => void;
  clear: () => void;
}>((set) => ({ from: null, start: (day) => set({ from: day }), clear: () => set({ from: null }) }));
