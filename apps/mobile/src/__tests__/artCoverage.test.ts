import { hasIllustration } from '@tinytrails/art';
import { loadLevel1Month } from '@tinytrails/content';
import { COLOR_HEX, colourOf, derivePlan, slugCandidates, type Option, type Plan } from '@/features/level1/derive';
import { playable } from '@/features/level1/howto';

/** Shapes are drawn in code (Picture.tsx), so they need no illustration file. */
const SHAPES = new Set(['circle', 'square', 'rectangle', 'triangle', 'oval', 'diamond', 'star', 'heart']);

const hasArt = (w: string) => SHAPES.has(w.toLowerCase()) || slugCandidates(w).some((s) => hasIllustration(s));

/** Every picture word a Level 1 activity shows, the same way Picture.tsx looks it up. */
function wordsOf(p: Plan): string[] {
  const out: string[] = [];
  const word = (w?: string) => {
    if (w) out.push(w);
  };
  const opt = (o: Option) => {
    if (!o.glyph && !(o.color && !o.word)) word(o.word);
  };
  switch (p.mode) {
    case 'rounds':
      p.rounds.forEach((r) => [...r.options, ...(r.show ?? [])].forEach(opt));
      break;
    case 'count':
      word(p.word);
      break;
    case 'sort':
      p.items.forEach((i) => opt(i.option));
      p.bins.forEach(opt);
      break;
    case 'paint':
    case 'jigsaw':
      word(p.picture);
      break;
    case 'feed':
      word(p.animal);
      word(p.food);
      break;
    case 'position':
      word(p.mover);
      word(p.place);
      break;
    case 'memory':
      p.items.forEach(word);
      break;
    case 'timer':
      p.steps.forEach((s) => s.option && opt(s.option));
      break;
    default:
      break;
  }
  return out;
}

describe('Level 1 art coverage', () => {
  it('has a drawing for every picture an activity shows (no placeholders)', () => {
    const missing = new Set<string>();
    for (let month = 1; month <= 12; month += 1) {
      for (const day of loadLevel1Month(month)) {
        for (const a of playable(day)) {
          for (const w of wordsOf(derivePlan(a))) {
            if (COLOR_HEX[w.trim().toLowerCase()]) continue;
            if (hasArt(w)) continue;
            const c = colourOf(w);
            if (c && hasArt(c.thing)) continue;
            missing.add(w);
          }
        }
      }
    }
    expect([...missing].sort()).toEqual([]);
  });

  it('maps other names to pictures that exist', () => {
    for (const [word, slug] of [
      ['aeroplane', 'plane'],
      ['bunny', 'rabbit'],
      ['teddy bear', 'teddy'],
      ['orange (the fruit)', 'orange'],
      ['mangoes', 'mango'],
      ['cricket', 'cricket_insect'],
    ] as const) {
      expect(slugCandidates(word)).toContain(slug);
      expect(hasIllustration(slug)).toBe(true);
    }
  });
});
