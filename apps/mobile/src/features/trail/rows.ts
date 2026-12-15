import type { Day } from '@tinytrails/content';

export type TrailRow =
  | { kind: 'month'; key: string; month: number }
  | { kind: 'week'; key: string; week: number; theme: string; opensOnDay: number }
  | { kind: 'day'; key: string; day: Day; index: number };

export const ROW_HEIGHT = { month: 76, week: 64, day: 124 } as const;

/** Flattens the year into rows: a header per month, a header per week, then the days of that week. */
export function buildTrailRows(days: readonly Day[]): TrailRow[] {
  const rows: TrailRow[] = [];
  let month = 0;
  let week = 0;
  days.forEach((day, index) => {
    if (day.month !== month) {
      month = day.month;
      rows.push({ kind: 'month', key: `m${month}`, month });
    }
    if (day.week !== week) {
      week = day.week;
      rows.push({
        kind: 'week',
        key: `w${week}`,
        week,
        theme: day.theme,
        opensOnDay: day.unlock.opensOnDay,
      });
    }
    rows.push({ kind: 'day', key: day.id, day, index });
  });
  return rows;
}

/** Fixed row heights let the list jump straight to today's chapter. */
export function rowOffsets(rows: readonly TrailRow[]): number[] {
  const offsets: number[] = [];
  let y = 0;
  for (const r of rows) {
    offsets.push(y);
    y += ROW_HEIGHT[r.kind];
  }
  return offsets;
}

/** Sideways position (-1 to 1) so the chapters wind along the path. */
export function windingOffset(index: number): number {
  return Math.sin(index * 0.9);
}
