/** Calendar dates are plain "YYYY-MM-DD" strings in the family's local time. */
const MS_PER_DAY = 86_400_000;

function toUtc(date: string): number {
  const [y = 1970, m = 1, d = 1] = date.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function diffDays(from: string, to: string): number {
  return Math.round((toUtc(to) - toUtc(from)) / MS_PER_DAY);
}

export function addDays(date: string, n: number): string {
  return new Date(toUtc(date) + n * MS_PER_DAY).toISOString().slice(0, 10);
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2027-01-05" -> "5 Jan" */
export function shortDate(date: string): string {
  const [, m = 1, d = 1] = date.split('-').map(Number);
  return `${d} ${MONTHS[m - 1] ?? ''}`;
}
