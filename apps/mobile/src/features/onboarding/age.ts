/**
 * Maps a child's birth month and year to a curriculum level.
 * Level 1 is age 2 (the Little Explorer year), level 2 is age 3 (Curious Explorer).
 * ASSUMPTION pending product decision (plan Q9): under 36 months starts level 1, 36 to 59 months
 * starts level 2. Parents can change the level later in the grown-ups area.
 */
export type Level = 1 | 2;

export type AgeCheck =
  | { status: 'ok'; level: Level; ageMonths: number; note: string | null }
  | { status: 'invalid' }
  | { status: 'too_young' | 'too_old'; ageMonths: number };

export const MIN_MONTHS = 18;
export const MAX_MONTHS = 59;

export function ageInMonths(month: number, year: number, now: Date = new Date()): number {
  return (now.getFullYear() - year) * 12 + (now.getMonth() + 1 - month);
}

export function checkAge(
  month: number | null,
  year: number | null,
  now: Date = new Date(),
): AgeCheck {
  if (!month || !year || month < 1 || month > 12) return { status: 'invalid' };
  const ageMonths = ageInMonths(month, year, now);
  if (ageMonths < 0) return { status: 'invalid' };
  if (ageMonths < MIN_MONTHS) return { status: 'too_young', ageMonths };
  if (ageMonths > MAX_MONTHS) return { status: 'too_old', ageMonths };
  const level: Level = ageMonths < 36 ? 1 : 2;
  const note =
    ageMonths < 24
      ? 'Level 1 is made for age 2. Younger toddlers can join in with lots of help from you.'
      : null;
  return { status: 'ok', level, ageMonths, note };
}

export function describeAge(ageMonths: number): string {
  const years = Math.floor(ageMonths / 12);
  const months = ageMonths % 12;
  if (years === 0) return `${months} months old`;
  if (months === 0) return `${years} ${years === 1 ? 'year' : 'years'} old`;
  return `${years} ${years === 1 ? 'year' : 'years'} and ${months} ${months === 1 ? 'month' : 'months'} old`;
}

export const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

/** Birth years that can possibly be valid today (newest first). */
export function birthYearOptions(now: Date = new Date()): number[] {
  const y = now.getFullYear();
  return [y, y - 1, y - 2, y - 3, y - 4, y - 5];
}
