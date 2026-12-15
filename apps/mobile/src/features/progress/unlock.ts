import { addDays, diffDays } from './dates';

/**
 * Which day of the course the child is on, counted from the day they started (day 1 = start date).
 * Chapters open a week at a time: days 1 to 7 open on day 1, days 8 to 14 on day 8, and so on.
 */
export function courseDay(startDate: string, today: string): number {
  return Math.max(1, diffDays(startDate, today) + 1);
}

export function isUnlocked(opensOnDay: number, currentCourseDay: number): boolean {
  return opensOnDay <= currentCourseDay;
}

/** The calendar date a locked chapter opens. */
export function opensOnDate(startDate: string, opensOnDay: number): string {
  return addDays(startDate, opensOnDay - 1);
}

/** First open chapter that is not finished yet; falls back to the last open one. */
export function nextDayToPlay(
  openUpTo: number,
  isDone: (day: number) => boolean,
  totalDays = 365,
): number {
  const last = Math.min(openUpTo, totalDays);
  for (let d = 1; d <= last; d += 1) if (!isDone(d)) return d;
  return last;
}
