import { useMemo } from 'react';
import { dayKey, selectChildProgress, useProgressStore } from '@/features/progress/store';
import { TOTAL_DAYS } from '@/features/syllabus/syllabus';

export interface Journey {
  /** Whether a Level 1 journey day is finished. */
  isDone: (day: number) => boolean;
  /** Level 1 days finished. */
  daysDone: number;
  /** The first day not yet finished (the last day once everything is done). */
  nextDay: number;
}

/** Where a child is on the Level 1 journey, from the progress kept on this phone. */
export function useJourney(childId: string | undefined): Journey {
  const progress = useProgressStore(selectChildProgress(childId));
  return useMemo(() => {
    const keys = new Set(Object.keys(progress.days));
    const done = (d: number) => keys.has(dayKey(1, d));
    let next = 1;
    while (done(next) && next < TOTAL_DAYS) next += 1;
    return { isDone: done, daysDone: Object.values(progress.days).filter((d) => d.level === 1).length, nextDay: next };
  }, [progress.days]);
}
