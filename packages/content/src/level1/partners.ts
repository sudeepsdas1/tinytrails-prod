/**
 * Partners for the "Match the partners" sets (level1/partners.json). The curriculum names the
 * three pictures and the first partner; the file fills in the other two (marked "app").
 */
export interface Partner {
  item: string;
  /** What the partner is called on screen ("see", "calf", "yellow"). */
  partner: string;
  /** Illustration slug for the partner, or a colour name for a colour card. */
  picture?: string;
  colour?: string;
  /** Smaller picture, for babies ("calf" is a small cow). */
  scale?: number;
  /** Spoken when the pair is matched. */
  say: string;
  source: 'curriculum' | 'app';
}

// eslint-disable-next-line @typescript-eslint/no-require-imports
const file = require('../../level1/partners.json') as { sets: Record<string, Partner[]> };

/** The partners for a set of pictures, in the same order, or undefined when there are none. */
export function level1Partners(items: readonly string[]): Partner[] | undefined {
  const set = file.sets[items.map((i) => i.trim().toLowerCase()).join('|')];
  if (!set || set.length !== items.length) return undefined;
  return set;
}
