import type { Level1Activity } from '@tinytrails/content';

/** What a child sees as one thing to tap: a picture (by word), a letter or number, or a colour. */
export interface Option {
  id: string;
  word?: string;
  glyph?: string;
  color?: string;
  /** Scale for size comparisons ("big" and "small"). */
  scale?: number;
}

/** One thing to do. The child taps `need` right options; no fail state. */
export interface Round {
  say: string;
  options: Option[];
  /** Ids that count as right. `'any'` when the text does not say which: every tap is welcome. */
  right: string[] | 'any';
  /** How many right taps finish the round (default 1). */
  need?: number;
  /** Must be tapped in the order of `right` (steps in a routine, numbers). */
  ordered?: boolean;
  /** Said when the round is done, in place of the usual praise (the card's own line). */
  after?: string;
}

export type Plan =
  | { mode: 'rounds'; rounds: Round[] }
  | { mode: 'count'; word: string; total: number; say: string }
  | { mode: 'speak'; say: string; word?: string; glyph?: string; pauseMs: number; extra: number }
  | { mode: 'watch'; say: string; options: Option[] }
  | { mode: 'parent' };

type P = Record<string, unknown>;
const str = (p: P, k: string): string | undefined =>
  typeof p[k] === 'string' ? (p[k] as string) : undefined;
const num = (p: P, k: string): number | undefined =>
  typeof p[k] === 'number' ? (p[k] as number) : undefined;
const list = (p: P, k: string): string[] =>
  Array.isArray(p[k]) ? (p[k] as unknown[]).filter((x): x is string => typeof x === 'string') : [];

export const COLOR_HEX: Record<string, string> = {
  red: '#FF6B6B',
  blue: '#5BC0EB',
  yellow: '#FFC93C',
  green: '#7BD389',
  purple: '#9B5DE5',
  pink: '#F15BB5',
  orange: '#FF9F1C',
  brown: '#A9714B',
  black: '#2B2D42',
  white: '#FFFFFF',
};

/** Lowercase, spaces to underscores, no articles: "A fire engine" -> "fire_engine". */
export const wordSlug = (w: string): string =>
  w
    .toLowerCase()
    .replace(/^(?:a|an|the)\s+/, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');

/** Candidate art names for a word, most specific first ("ducks" also tries "duck"). */
export function slugCandidates(word: string): string[] {
  const s = wordSlug(word);
  const out = [s];
  if (s.endsWith('ies')) out.push(`${s.slice(0, -3)}y`);
  if (s.endsWith('es')) out.push(s.slice(0, -2));
  if (s.endsWith('s')) out.push(s.slice(0, -1));
  return out;
}

const word = (w: string, i = 0): Option => ({ id: `${wordSlug(w)}-${i}`, word: w });
const glyph = (g: string, i = 0): Option => ({ id: `g${g}-${i}`, glyph: g });
const swatch = (c: string, i = 0): Option => ({
  id: `c${c}-${i}`,
  color: COLOR_HEX[c.toLowerCase()] ?? '#9AA0A6',
  word: c,
});

const PIECE_COLORS = ['#FFC93C', '#5BC0EB', '#7BD389', '#FF9F1C', '#F15BB5', '#9B5DE5'];

const intro = (a: Level1Activity) => a.voice;
/** The card's n-th quoted line, if any (what the buddy says about a picture once tapped). */
const quote = (a: Level1Activity, n: number): string | undefined => a.quotes[n];
const repeat = <T>(n: number, f: (i: number) => T): T[] =>
  Array.from({ length: Math.max(1, n) }, (_, i) => f(i));

function tapReveal(a: Level1Activity, p: P): Plan {
  const kind = str(p, 'kind');
  const taps = num(p, 'taps') ?? 3;
  const subject = str(p, 'subject');
  if ((kind === 'letter' || kind === 'number') && subject)
    return {
      mode: 'rounds',
      rounds: repeat(Math.min(taps, 4), (i) => ({
        say: i === 0 ? intro(a) : subject,
        options: [glyph(subject, i)],
        right: 'any' as const,
        ...(quote(a, i) ? { after: quote(a, i) } : {}),
      })),
    };
  if (kind === 'picture' && subject)
    return {
      mode: 'rounds',
      rounds: repeat(Math.min(taps, 4), (i) => ({
        say: i === 0 ? intro(a) : subject,
        options: [word(subject, i)],
        right: 'any' as const,
        ...(quote(a, i) ? { after: quote(a, i) } : {}),
      })),
    };
  const items = list(p, 'items');
  if (items.length > 0)
    return {
      mode: 'rounds',
      rounds: items.slice(0, 6).map((it, i) => ({
        say: i === 0 ? intro(a) : it,
        options: [word(it, i)],
        right: 'any' as const,
        ...(quote(a, i) ? { after: quote(a, i) } : {}),
      })),
    };
  if (subject)
    return { mode: 'rounds', rounds: [{ say: intro(a), options: [word(subject)], right: 'any' }] };
  return { mode: 'watch', say: intro(a), options: [word(a.title)] };
}

function choice(a: Level1Activity, p: P): Plan {
  const kind = str(p, 'kind');
  const rounds = num(p, 'rounds') ?? 3;
  const choices = list(p, 'choices');
  if (kind === 'letters' && choices.length > 0) {
    const targets = list(p, 'targets');
    const pool = targets.length > 0 ? targets : choices;
    return {
      mode: 'rounds',
      rounds: repeat(Math.min(rounds, pool.length || rounds), (i) => {
        const t = pool[i % pool.length] ?? choices[0] ?? '';
        return {
          say: i === 0 ? intro(a) : `Find ${t}.`,
          options: choices.map((c, j) => glyph(c, j)),
          right:
            targets.length > 0
              ? choices.map((c, j) => glyph(c, j).id).filter((_, j) => choices[j] === t)
              : ('any' as const),
        };
      }),
    };
  }
  if (kind === 'sizes') {
    const subject = str(p, 'subject') ?? 'teddy';
    const big = { ...word(subject, 0), id: 'big', scale: 1 };
    const small = { ...word(subject, 1), id: 'small', scale: 0.6 };
    return {
      mode: 'rounds',
      rounds: [
        { say: intro(a), options: [big, small], right: ['big'] },
        { say: 'Now tap the small one!', options: [big, small], right: ['small'] },
      ],
    };
  }
  if (choices.length > 0)
    return {
      mode: 'rounds',
      rounds: repeat(Math.min(rounds, 3), (i) => ({
        say: i === 0 ? intro(a) : a.title,
        options: choices.map((c, j) => word(c, j)),
        right:
          kind === 'goes-with' || kind === 'safety-scene' || kind === 'manners'
            ? ('any' as const)
            : ('any' as const),
      })),
    };
  const subject = str(p, 'subject');
  const items = list(p, 'items');
  if (items.length > 0)
    return {
      mode: 'rounds',
      rounds: [{ say: intro(a), options: items.map((c, j) => word(c, j)), right: 'any' }],
    };
  return { mode: 'watch', say: intro(a), options: subject ? [word(subject)] : [] };
}

function audioChoice(a: Level1Activity, p: P): Plan {
  const choices = list(p, 'choices');
  const sound = str(p, 'sound');
  const kind = str(p, 'kind');
  if (choices.length < 2) return { mode: 'watch', say: intro(a), options: [] };
  const right =
    kind === 'first-sound' && sound
      ? choices
          .map((c, j) => ({ c, j }))
          .filter(({ c }) => c.toLowerCase().startsWith(sound))
          .map(({ c, j }) => word(c, j).id)
      : [];
  return {
    mode: 'rounds',
    rounds: repeat(Math.min(num(p, 'rounds') ?? 2, 3), (i) => ({
      say: i === 0 ? intro(a) : a.title,
      options: choices.map((c, j) => word(c, j)),
      right: right.length > 0 ? right : ('any' as const),
    })),
  };
}

function countTap(a: Level1Activity, p: P): Plan {
  const object = str(p, 'object') ?? 'ball';
  const total = Math.min(20, num(p, 'total') ?? 3);
  return { mode: 'count', word: object, total, say: intro(a) };
}

function simpleItems(a: Level1Activity, p: P, from: string[], need?: number): Plan {
  if (from.length === 0) return { mode: 'watch', say: intro(a), options: [word(a.title)] };
  return {
    mode: 'rounds',
    rounds: [
      {
        say: intro(a),
        options: from.map((c, j) => word(c, j)),
        right: 'any',
        ...(need ? { need } : {}),
      },
    ],
  };
}

export function derivePlan(a: Level1Activity): Plan {
  const p = a.params as P;
  switch (a.component) {
    case 'parent_card':
      return { mode: 'parent' };
    case 'tap_reveal':
      return tapReveal(a, p);
    case 'choice':
      return choice(a, p);
    case 'audio_choice':
      return audioChoice(a, p);
    case 'count_tap':
      return countTap(a, p);
    case 'voice_answer':
      return {
        mode: 'speak',
        say: intro(a),
        word: str(p, 'word'),
        glyph: str(p, 'letter'),
        pauseMs: (num(p, 'waitSeconds') ?? 3) * 1000,
        extra: num(p, 'extraWords') ?? 0,
      };
    case 'trace': {
      const g = str(p, 'glyph') ?? a.title;
      return {
        mode: 'rounds',
        rounds: repeat(Math.min(num(p, 'repeats') ?? 2, 3), (i) => ({
          say: i === 0 ? intro(a) : 'Again!',
          options: [glyph(g, i)],
          right: 'any' as const,
        })),
      };
    }
    case 'paint': {
      const colours = list(p, 'colours');
      const answer = str(p, 'answerColour');
      const options = colours.map((c, i) => swatch(c, i));
      if (options.length === 0)
        return { mode: 'watch', say: intro(a), options: [word(str(p, 'picture') ?? a.title)] };
      const right = answer
        ? options.filter((o) => o.word?.toLowerCase() === answer.toLowerCase()).map((o) => o.id)
        : [];
      return {
        mode: 'rounds',
        rounds: [{ say: intro(a), options, right: right.length > 0 ? right : 'any' }],
      };
    }
    case 'bubble_pop': {
      const colour = str(p, 'colour') ?? 'red';
      const other = str(p, 'distractor') ?? 'blue';
      const pops = Math.min(num(p, 'pops') ?? 3, 5);
      return {
        mode: 'rounds',
        rounds: repeat(pops, (i) => {
          const good = swatch(colour, i);
          return {
            say: i === 0 ? intro(a) : `Pop ${colour}!`,
            options: [good, swatch(other, i + 10)],
            right: [good.id],
          };
        }),
      };
    }
    case 'drag_build': {
      const food = str(p, 'food') ?? 'apple';
      const total = Math.min(num(p, 'total') ?? 5, 8);
      return {
        mode: 'rounds',
        rounds: [
          {
            say: intro(a),
            options: repeat(total, (i) => word(food, i)),
            right: 'any',
            need: Math.min(num(p, 'target') ?? 3, total),
          },
        ],
      };
    }
    case 'drag_sort': {
      const kind = str(p, 'kind');
      const baskets = list(p, 'baskets');
      const items = list(p, 'items');
      if (kind === 'colours') return simpleItems(a, p, baskets, 1);
      return simpleItems(a, p, items.length > 0 ? items : baskets);
    }
    case 'drag_match': {
      const kind = str(p, 'kind');
      if (kind === 'same-picture')
        return simpleItems(a, p, [str(p, 'subject') ?? a.title, str(p, 'subject') ?? a.title]);
      if (kind === 'letter-case') {
        const pair = (p['pairs'] as string[][] | undefined)?.[0];
        return {
          mode: 'rounds',
          rounds: [
            {
              say: intro(a),
              options: pair ? [glyph(pair[0] ?? '', 0), glyph(pair[1] ?? '', 1)] : [],
              right: 'any',
            },
          ],
        };
      }
      return simpleItems(
        a,
        p,
        list(p, 'items')
          .concat(list(p, 'shapes'))
          .concat(str(p, 'mover') ? [str(p, 'mover') as string] : []),
      );
    }
    case 'peekaboo_cups': {
      const n = num(p, 'cups') ?? 3;
      return {
        mode: 'rounds',
        rounds: [
          { say: intro(a), options: repeat(n, (i) => ({ ...word('cup', i) })), right: 'any' },
        ],
      };
    }
    case 'sequence': {
      const steps = list(p, 'steps');
      const n = num(p, 'count') ?? 0;
      const items = steps.length > 0 ? steps : repeat(n, (i) => `cup ${i + 1}`);
      const options = items.map((s, i) => word(s, i));
      return options.length === 0
        ? { mode: 'watch', say: intro(a), options: [] }
        : {
            mode: 'rounds',
            rounds: [
              {
                say: intro(a),
                options,
                right: options.map((o) => o.id),
                ordered: true,
                need: options.length,
              },
            ],
          };
    }
    case 'move_timer': {
      const moves = list(p, 'moves');
      return moves.length === 0
        ? { mode: 'watch', say: intro(a), options: [word(a.title)] }
        : {
            mode: 'rounds',
            rounds: moves.slice(0, 4).map((m, i) => ({
              say: i === 0 ? intro(a) : m,
              options: [word(m, i)],
              right: 'any' as const,
            })),
          };
    }
    case 'memory_pairs': {
      const items = list(p, 'items');
      return items.length === 0
        ? { mode: 'watch', say: intro(a), options: [] }
        : {
            mode: 'rounds',
            rounds: [
              {
                say: intro(a),
                options: items.map((c, i) => word(c, i)),
                right: 'any',
                need: Math.min(items.length, 3),
              },
            ],
          };
    }
    case 'jigsaw': {
      const n = Math.min(num(p, 'pieces') ?? 2, 6);
      return {
        mode: 'rounds',
        rounds: [
          {
            say: intro(a),
            options: repeat(n, (i) => ({
              id: `piece-${i}`,
              color: PIECE_COLORS[i % PIECE_COLORS.length],
            })),
            right: 'any',
            need: n,
          },
        ],
      };
    }
    default:
      return { mode: 'watch', say: intro(a), options: [] };
  }
}
