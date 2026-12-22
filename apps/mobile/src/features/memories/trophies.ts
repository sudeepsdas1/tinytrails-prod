export interface Stats {
  daysDone: number;
  streak: number;
  toffees: number;
  goldenToffees: number;
}

export interface Trophy {
  id: string;
  /** Art slug for the trophy picture. */
  icon: string;
  /** Short line for the grown-up under the picture. */
  label: string;
  earned: (s: Stats) => boolean;
}

export const TROPHIES: Trophy[] = [
  { id: 'first-day', icon: 'star', label: 'First day finished', earned: (s) => s.daysDone >= 1 },
  { id: 'week', icon: 'star', label: '7 days finished', earned: (s) => s.daysDone >= 7 },
  { id: 'month', icon: 'star', label: '30 days finished', earned: (s) => s.daysDone >= 30 },
  { id: 'hundred', icon: 'star', label: '100 days finished', earned: (s) => s.daysDone >= 100 },
  { id: 'year', icon: 'star', label: 'All 360 days finished', earned: (s) => s.daysDone >= 360 },
  { id: 'streak3', icon: 'flame', label: '3 days in a row', earned: (s) => s.streak >= 3 },
  { id: 'streak7', icon: 'flame', label: '7 days in a row', earned: (s) => s.streak >= 7 },
  { id: 'streak30', icon: 'flame', label: '30 days in a row', earned: (s) => s.streak >= 30 },
  { id: 'toffee50', icon: 'toffee', label: '50 toffees', earned: (s) => s.toffees >= 50 },
  { id: 'toffee250', icon: 'toffee', label: '250 toffees', earned: (s) => s.toffees >= 250 },
  {
    id: 'golden10',
    icon: 'toffee_golden',
    label: '10 golden toffees',
    earned: (s) => s.goldenToffees >= 10,
  },
  {
    id: 'golden100',
    icon: 'toffee_golden',
    label: '100 golden toffees',
    earned: (s) => s.goldenToffees >= 100,
  },
];

export const earnedTrophies = (s: Stats): Trophy[] => TROPHIES.filter((t) => t.earned(s));

/** The 12 month toys, in order. Names come from the curriculum (`level1Months[i].toy`). */
export interface Toy {
  month: number;
  name: string;
  /** Day that wins it: 30, 60, ... 360. */
  day: number;
  /** Art names to try, most specific first; a placeholder is shown if none is drawn. */
  art: string[];
}

const ART: string[][] = [
  ['teddy_bear', 'teddy', 'bear'],
  ['big_red_car', 'car'],
  ['panda_teddy', 'panda'],
  ['bus'],
  ['rabbit'],
  ['fire_engine'],
  ['elephant'],
  ['train'],
  ['lion'],
  ['auto_rickshaw'],
  ['polar_bear'],
  ['car'],
];

export function toysFrom(months: readonly { month: number; toy: string }[]): Toy[] {
  return months.map((m, i) => ({
    month: m.month,
    name: m.toy.replace(/^(?:a|an)\s+/i, ''),
    day: m.month * 30,
    art: ART[i] ?? [],
  }));
}
