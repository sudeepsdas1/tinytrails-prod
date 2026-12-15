import { addDays } from './dates';

export interface StreakResult {
  current: number;
  longest: number;
}

/**
 * A streak is a run of calendar days with at least one finished chapter. It stays alive through
 * today so a family that has not played yet today keeps yesterday's streak. The server
 * recalculates this (Phase 8); this local version keeps the header right when offline.
 */
export function computeStreak(activeDates: readonly string[], today: string): StreakResult {
  const days = new Set(activeDates);
  if (days.size === 0) return { current: 0, longest: 0 };

  let current = 0;
  let cursor = days.has(today) ? today : addDays(today, -1);
  while (days.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -1);
  }

  let longest = 0;
  for (const d of days) {
    if (days.has(addDays(d, -1))) continue; // not the start of a run
    let run = 0;
    let c = d;
    while (days.has(c)) {
      run += 1;
      c = addDays(c, 1);
    }
    longest = Math.max(longest, run);
  }
  return { current, longest: Math.max(longest, current) };
}
