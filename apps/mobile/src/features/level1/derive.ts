import { getLevel1Day, level1Partners, level1Skills, type Level1Activity } from '@tinytrails/content';

/**
 * Turns one curriculum activity into a game the app can play, using only what the activity's own
 * data says (its params and quoted lines). Every plan carries the question (shown on top and read
 * aloud), a short "how to play" line, a step-by-step guide for grown-ups, and every line it can
 * say, so the voice list can be built from the same logic (scripts/voice-lines.ts).
 *
 * Rule: a question with a right answer only accepts that answer. "Any tap is fine" is used only
 * when every choice really is right (free play, kind choices).
 */

/** What a child sees as one thing to tap. */
export interface Option {
  id: string;
  /** Art is found from this word ("red ball" shows a ball on a red disc). */
  word?: string;
  /** A big letter or number instead of a picture. */
  glyph?: string;
  /** A plain colour disc (paint pots, balloons, baskets). */
  color?: string;
  /** Size for big and small (1 = normal). */
  scale?: number;
  /** Stretch for tall/short and long/short (1 = normal). */
  stretchX?: number;
  stretchY?: number;
  /** Drawn as a flat shadow (in this colour, or dark grey). */
  silhouette?: boolean;
  tint?: string;
  /** Drawn pale (empty). */
  faded?: boolean;
  /** A caption under the picture (for grown-ups; the voice says it too). */
  label?: string;
  /** A sound effect played on tap (instruments). */
  sound?: string;
  /**
   * Exactly one thing (a counting tile, a piece of food, one of the "show me 3" pictures): the
   * picture is looked up by the singular word first, so "ducks" shows one duck, never the group.
   */
  one?: boolean;
}

/** One question. The child taps `need` right options; no fail state. */
export interface Round {
  say: string;
  options: Option[];
  /** Ids that count as right. `'any'` only when every option is a right answer. */
  right: string[] | 'any';
  need?: number;
  /** Must be tapped in the order of `right`. */
  ordered?: boolean;
  /** Said when the round is done, in place of the usual praise. */
  after?: string;
  /** Pictures shown big above the choices: the thing the question is about. */
  show?: Option[];
  /**
   * Pictures to look at first (a memory game: every toy, before one goes). They show alone for a
   * few seconds with `beforeSay`; then `show`, the choices and the question take their place.
   */
  before?: Option[];
  beforeSay?: string;
}

export type PositionWord =
  | 'in'
  | 'out'
  | 'on'
  | 'under'
  | 'up'
  | 'down'
  | 'next to'
  | 'behind'
  | 'left'
  | 'right';

export type Game =
  | { mode: 'rounds'; rounds: Round[] }
  | { mode: 'count'; word: string; total: number; ask: Round | null }
  | { mode: 'speak'; word?: string; glyph?: string; pauseMs: number }
  | { mode: 'sort'; items: { option: Option; bin: string; after?: string }[]; bins: Option[] }
  | { mode: 'paint'; picture: string; pots: Option[]; answer: string | null; yes: string; no: string }
  | { mode: 'feed'; animal: string; food: string; total: number; target: number; full: string }
  | {
      mode: 'position';
      mover: string;
      place: string;
      rounds: { word: PositionWord; say: string; after: string }[];
    }
  | { mode: 'cups'; cupsPerRound: number[]; hidden: string }
  | { mode: 'memory'; items: string[] }
  | { mode: 'jigsaw'; picture: string; pieces: number }
  | { mode: 'timer'; steps: { say: string; option?: Option; seconds: number }[] }
  | { mode: 'clap'; taps: number; sound: string }
  | { mode: 'draw'; glyph?: string };

export type Plan = Game & {
  /** Said once before the question at the start (a replay's "Let's play it again!"). */
  intro?: string;
  /** Shown on top and read aloud first. */
  question: string;
  /** One short line under the question: what to do. Read after the question. */
  howTo: string;
  /** Steps for the grown-up's guide card. Not read aloud. */
  guide: string[];
};

// ---------------------------------------------------------------------------------------------
// Helpers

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
  grey: '#9AA0A6',
  gray: '#9AA0A6',
};
const COLOURS = Object.keys(COLOR_HEX);

/** Lowercase, spaces to underscores, no articles: "A fire engine" -> "fire_engine". */
export const wordSlug = (w: string): string =>
  w
    .toLowerCase()
    .replace(/^(?:a|an|the)\s+/, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');

/** Candidate art names for a word, most specific first ("ducks" also tries "duck"). */
/**
 * Words the cards use for a thing that already has a picture under another name. Only true
 * equivalents (and "insect" -> ladybird, a real insect), so a picture never teaches a wrong word.
 */
const WORD_ALIASES: Record<string, string> = {
  aeroplane: 'plane',
  bunny: 'rabbit',
  teddy_bear: 'teddy',
  chair: 'chairs',
  button: 'buttons',
  papa: 'daddy',
  dadi: 'grandma',
  mangoe: 'mango',
  orange_the_fruit: 'orange',
  lotus_flower: 'lotus',
  bunch_of_grapes: 'grapes',
  night_star: 'stars',
  insect: 'ladybird',
  hear: 'ears_hear',
  see: 'eyes_see',
  story: 'book',
  roof: 'house',
  blanket: 'quilt',
  candy: 'sweets',
  sleep: 'sleeping',
  bath_time: 'bath',
  toy: 'teddy',
  washing_hands: 'rinse',
  pond: 'trail_pond',
  // Level 1 means the insect; Level 2's "cricket" is the sport and needs its own picture.
  cricket: 'cricket_insect',
};

export function slugCandidates(word: string): string[] {
  const s = wordSlug(word);
  const out = [s];
  if (s.endsWith('ies')) out.push(`${s.slice(0, -3)}y`);
  if (s.endsWith('es')) out.push(s.slice(0, -2));
  if (s.endsWith('s')) out.push(s.slice(0, -1));
  for (const c of [...out]) {
    const alias = WORD_ALIASES[c];
    if (alias) out.push(alias);
  }
  return out;
}

/**
 * The illustration an option shows (the same lookup the screens use). `one` asks for a single
 * thing: the singular word is tried first ("ducks" gives "duck").
 */
export function artSlugFor(word: string, has: (slug: string) => boolean, one = false): string | undefined {
  const pick = (w: string) => {
    const words = one ? [singularOf(w), w] : [w];
    return words.flatMap(slugCandidates).find(has);
  };
  const coloured = colourOf(word);
  return pick(word) ?? (coloured ? pick(coloured.thing) : undefined);
}

/** Illustrations that show more than one thing ("ducks", "cow_cows", "cat_and_kitten"). */
export function isGroupArt(slug: string): boolean {
  if (/_and_/.test(slug) || /^([a-z]+)_\1(s|es)$/.test(slug)) return true;
  if (['corn_cobs', 'train_carriages', 'family_members', 'grandparents', 'friends', 'teddies', 'loaves'].includes(slug)) return true;
  const w = slug.replace(/_/g, ' ');
  return isPlural(w) && !ALWAYS_PLURAL.has(lastWord(w)) && !/(ears|eyes|hands|feet|toes|fingers|teeth|noses)$/.test(w);
}

/** "red ball" -> { colour: 'red', thing: 'ball' }. */
export function colourOf(word: string): { colour: string; thing: string } | null {
  const m = /^(red|blue|yellow|green|purple|pink|orange|brown|black|white|grey|gray)\s+(.+)$/i.exec(
    word.trim(),
  );
  return m ? { colour: m[1]!.toLowerCase(), thing: m[2]! } : null;
}

const pic = (w: string, i = 0, extra: Partial<Option> = {}): Option => ({
  id: `${wordSlug(w)}-${i}`,
  word: w,
  ...extra,
});
const glyph = (g: string, i = 0): Option => ({ id: `g${g}-${i}`, glyph: g });
const swatch = (c: string, i = 0): Option => ({
  id: `c${c}-${i}`,
  color: COLOR_HEX[c.toLowerCase()] ?? '#9AA0A6',
  word: c,
  label: c,
});

/** A stable shuffle for one activity, so the same card always looks the same. */
function shuffler(seedText: string) {
  let s = 0;
  for (const ch of seedText) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  const rnd = () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
  return <T>(xs: readonly T[]): T[] => {
    const out = [...xs];
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rnd() * (i + 1));
      [out[i], out[j]] = [out[j]!, out[i]!];
    }
    return out;
  };
}

/**
 * Letters, numbers, colours or shapes first taught on or before a journey day, newest first, so
 * wrong choices only use things the child has already met (where there are any).
 */
export function taughtBy(day: number, area: 'letters' | 'numbers' | 'colours' | 'shapes'): string[] {
  const items = level1Skills.areas.find((x) => x.id === area)?.items ?? [];
  return items
    .filter((i) => i.day <= day)
    .sort((x, y) => y.day - x.day)
    .map((i) => i.label);
}

/** Swaps choices that are not taught yet for ones that are (keeping the right answers). */
function taughtChoices(choices: string[], keep: string[], day: number): string[] {
  const area = (c: string) => (/^[A-Z]$/.test(c) ? 'letters' : /^\d+$/.test(c) ? 'numbers' : null);
  const used = new Set(choices);
  return choices.map((c) => {
    const kind = area(c);
    if (!kind || keep.includes(c)) return c;
    const known = taughtBy(day, kind);
    if (known.includes(c)) return c;
    const instead = known.find((k) => !used.has(k));
    if (!instead) return c;
    used.add(instead);
    return instead;
  });
}

/** Things with pictures, used as the "other" choices when a card names only the right one. */
const OTHERS = ['ball', 'cat', 'apple', 'car', 'duck', 'cup', 'hat', 'fish', 'sun', 'bus', 'teddy', 'flower'];
const others = (exclude: string[], n: number, shuffle: <T>(x: readonly T[]) => T[]) =>
  shuffle(OTHERS.filter((w) => !exclude.map(wordSlug).includes(wordSlug(w)))).slice(0, n);

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const repeat = <T>(n: number, f: (i: number) => T): T[] =>
  Array.from({ length: Math.max(1, n) }, (_, i) => f(i));

/**
 * Letter sounds. The cards write a sound as "d-d" (and "a-a-apple"), which reads aloud as the
 * letter name twice. They become "/d/", which the voice generator turns into the real sound and
 * grown-ups know as a phonics sound.
 */
// ---- Small grammar helpers, so generated lines read naturally ("These are ears", "2 horses").

const FEELING_WORDS = new Set(['happy', 'sad', 'angry', 'scared', 'sleepy', 'excited', 'tired', 'hungry', 'calm', 'surprised', 'shy', 'proud', 'worried', 'silly', 'grumpy']);
const MASS_NOUNS = new Set(['milk', 'water', 'rice', 'bread', 'dal', 'curd', 'soap', 'grass', 'sand', 'snow', 'rain', 'soup', 'juice', 'food', 'fruit', 'corn', 'wheat', 'air', 'mud', 'toast', 'cheese']);
const ALWAYS_PLURAL = new Set(['pyjamas', 'glasses', 'scissors', 'trousers', 'pants', 'jeans', 'shorts', 'teeth', 'feet', 'mice', 'people', 'children']);
const ING_NOUNS = /^(ring|king|swing|string|wing|spring|thing|ceiling|building|pudding|earring|morning|evening|ping)s?$/;
/** Family members are named, not counted: "This is Mummy!", never "This is a mummy!". */
const FAMILY_NAMES = new Set(['mummy', 'mumma', 'mama', 'papa', 'daddy', 'dadi', 'dada', 'nani', 'nana', 'didi', 'bhaiya', 'grandma', 'grandpa', 'granny', 'chacha', 'chachi', 'mausi', 'bua']);
const IRREGULAR: Record<string, string> = { fish: 'fish', sheep: 'sheep', deer: 'deer', mouse: 'mice', tooth: 'teeth', foot: 'feet', child: 'children', person: 'people' };

/** The word that decides grammar: "bunch of grapes" -> "bunch", "red balls" -> "balls". */
const lastWord = (w: string) => w.trim().toLowerCase().split(/\s+of\s+/)[0]!.split(/\s+/).pop() ?? '';

export const isPlural = (w: string): boolean => {
  const last = lastWord(w);
  if (ALWAYS_PLURAL.has(last)) return true;
  if (IRREGULAR[last] === last) return false;
  return /s$/.test(last) && !/(ss|us|is)$/.test(last);
};

export const articleFor = (w: string): 'a' | 'an' =>
  /^[aeiou]/i.test(w.trim()) && !/^(uni|use|eu|one)/i.test(w.trim()) ? 'an' : 'a';

export function pluralOf(w: string): string {
  if (isPlural(w)) return w;
  const last = lastWord(w);
  const head = w.trim().slice(0, w.trim().length - last.length);
  const irregular = IRREGULAR[last];
  if (irregular) return head + irregular;
  if (/[^aeiou]y$/.test(last)) return `${head}${last.slice(0, -1)}ies`;
  if (/(s|x|z|ch|sh|[^aeiou]o)$/.test(last)) return `${head}${last}es`;
  return `${head}${last}s`;
}

export function singularOf(w: string): string {
  if (!isPlural(w)) return w;
  const last = lastWord(w);
  const head = w.trim().slice(0, w.trim().length - last.length);
  const irregular = Object.entries(IRREGULAR).find(([, many]) => many === last);
  if (irregular) return head + irregular[0];
  if (ALWAYS_PLURAL.has(last)) return w;
  if (/ies$/.test(last)) return `${head}${last.slice(0, -3)}y`;
  if (/(ches|shes|xes|sses|zes|[^aeiou]oes)$/.test(last)) return `${head}${last.slice(0, -2)}`;
  return `${head}${last.slice(0, -1)}`;
}

/** "This is an apple" / "These are ears" / "This face is angry" / "Look! Tidying toys" (no end mark). */
export function thisIs(w: string): string {
  const s = w.trim();
  const low = s.toLowerCase();
  if (FEELING_WORDS.has(low)) return `This face is ${low}`;
  if (FAMILY_NAMES.has(low)) return `This is ${cap(low)}`;
  if (low.split(/\s+/).some((x) => /ing$/.test(x) && !ING_NOUNS.test(x))) return `Look! ${cap(s)}`;
  if (MASS_NOUNS.has(low)) return `This is ${s}`;
  if (isPlural(s)) return `These are ${s}`;
  return `This is ${articleFor(s)} ${s}`;
}

/**
 * What to call the pictures in counting and colouring games. Some cards count feelings or actions
 * ("Count the happys", "Count the sleepings"): those are said as faces and pictures instead.
 */
function nounFor(w: string, many: boolean): string {
  const low = w.trim().toLowerCase();
  if (FEELING_WORDS.has(low)) return `${low} ${many ? 'faces' : 'face'}`;
  if (low.split(/\s+/).some((x) => /ing$/.test(x) && !ING_NOUNS.test(x))) return many ? 'pictures' : 'picture';
  if (MASS_NOUNS.has(low)) return `${many ? 'bowls' : 'bowl'} of ${low}`;
  return many ? pluralOf(w) : singularOf(w);
}

const paintName = (w: string): string => {
  const low = w.trim().toLowerCase();
  if (FEELING_WORDS.has(low)) return `${low} face`;
  if (low.split(/\s+/).some((x) => /ing$/.test(x) && !ING_NOUNS.test(x))) return `${low} picture`;
  return w;
};

/** "A banana is" / "Grapes are", for the paint lines. */
const thingIs = (w: string) => (isPlural(w) ? `${cap(w)} are` : `${cap(articleFor(w))} ${w} is`);

/** "a" -> "A": letters are said and shown by name, never as a sound ("a-a", "/a/"). */
const L = (x: string) => x.toUpperCase();

/**
 * The curriculum teaches letters by their sound ("This is A! A says 'a-a'. Can you say a-a?").
 * The owner asked for letter names instead ("This is A! Repeat after me: A!"), so every sound
 * form is rewritten to the letter's name here, for both the screen and the voice.
 */
export function letterNames(text: string): string {
  return text
    // X is written as its sound with a note for grown-ups ("ks (as in box)"); said aloud, the note
    // reads as words. X gets its name like every other letter.
    .replace(/X says 'ks \(as in box\)'\. Can you say ks \(as in box\)\?/g, 'Repeat after me: X!')
    .replace(/They both say 'ks \(as in box\)'\./g, 'They are both X!')
    .replace(/Listen to its sound: ks \(as in box\), ks \(as in box\), ks \(as in box\)!/g, 'Say it with me: X, X, X!')
    .replace(/X for box! ks \(as in box\)-box\./g, 'X for box! Box ends with X.')
    .replace(/ks \(as in box\)(?:\u2026|\.\.\.|,)\s*box\b/g, 'X for box')
    .replace(/'?ks \(as in box\)'?/g, 'X')
    .replace(/X says ks, like in box!/g, 'X is at the end of box!')
    .replace(/This is ([A-Z])! \1 says '([a-z])-\2'\. Can you say \2-\2\?/g, 'This is $1! Repeat after me: $1!')
    .replace(/They both say '([a-z])-\1'\./g, (_m, x: string) => `They are both ${L(x)}!`)
    .replace(/Listen to its sound: ([a-z])-\1, \1-\1, \1-\1!/g, (_m, x: string) => `Say it with me: ${L(x)}, ${L(x)}, ${L(x)}!`)
    .replace(/Say the sound of ([A-Z]) together: '([a-z])-\2'\./g, 'Say it together: $1!')
    .replace(/\b([A-Z]) for ([a-z]+)! ([a-z])-\3\./g, '$1 for $2!')
    .replace(/\b([a-z])-\1(?:-|, ?|\u2026 ?|\.\.\. ?)([a-z]{2,})\b/g, (_m, x: string, w: string) => `${L(x)} for ${w}`)
    .replace(/'([a-z])-\1'/g, (_m, x: string) => L(x))
    .replace(/\b([a-z])-\1\b/g, (_m, x: string) => L(x))
    .replace(/\/([a-z])\//g, (_m, x: string) => L(x));
}

export function fixLine(text: string): string {
  return letterNames(text)
    .replace(/\bThis is (?:a|an) ([A-Za-z][A-Za-z -]*?)(?=[.!?])/g, (_m, w: string) => thisIs(w))
    .replace(/\s+/g, ' ')
    .trim();
}

const GENERIC = /^(let's make something!|what should we do\?|get up and move!|let's do it the healthy way!|.*let's think!|.*ready\?)$/i;

/** The question: the card's own line, unless it is a generic one ("Let's think!"). */
function questionOf(a: Level1Activity, fallback?: string): string {
  const v = fixLine(a.voice);
  if (!GENERIC.test(v)) return v;
  return fallback ?? `${a.title.replace(/^Quick replay: /, '')}!`;
}

const cheer = (a: Level1Activity, re: RegExp): string | undefined =>
  a.quotes.map(fixLine).find((q) => re.test(q));

// ---------------------------------------------------------------------------------------------
// Guides (for grown-ups; plain text, not read aloud)

const GUIDE = {
  choose: (n: number) => [
    'Listen to the question (tap the words or your buddy to hear it again).',
    'Tap the right picture.',
    n > 1 ? `There are ${n} questions. Then a toffee drops in the jar.` : 'Then a toffee drops in the jar.',
  ],
  reveal: (n: number) => [
    'Tap the picture to hear about it.',
    n > 1 ? `Tap ${n} times; each tap tells something new.` : 'Listen to what it says.',
    'Then a toffee drops in the jar.',
  ],
  count: ['Tap each one, one by one.', 'Count out loud with the voice.', 'Then answer: how many?'],
  speak: ['Listen to the word.', 'Say it out loud (nothing is recorded).', 'The voice cheers, then a toffee.'],
  sort: ['Tap a picture to pick it up.', 'Then tap the basket it belongs in.', 'Sort them all to get a toffee.'],
  paint: ['Tap a paint pot to pick a colour.', 'Then tap the picture to paint it.', 'The real colour wins a toffee.'],
  feed: (target: number) => [
    'Tap the food to give it to the animal.',
    `It wants exactly ${target}. Count each one out loud.`,
    'When it is full, a toffee drops in the jar.',
  ],
  position: ['Listen: in, out, on, under...', 'Tap the glowing spot where it should go.', 'Each right spot moves it there.'],
  cups: ['Watch which cup the ball goes under.', 'The cups move slowly.', 'Tap the cup with the ball.'],
  memory: ['Tap a card, then tap its twin.', 'Find all the pairs.', 'Then a toffee drops in the jar.'],
  jigsaw: ['Tap each piece.', 'It jumps into its place in the picture.', 'Finish the picture for a toffee.'],
  timer: ['Stand up and do what the voice says.', 'The ring shows how long to keep going.', 'Then a toffee drops in the jar.'],
  clap: ['Tap the big button along with the beat.', 'Clap your hands too!', 'Then a toffee drops in the jar.'],
  trace: ['Put a finger on the green dot.', 'Follow the grey path along the dashed line.', 'Draw the whole letter, then tap the tick.'],
  draw: ['Pick a colour.', 'Draw with a finger. No rules!', 'Tap the tick when finished.'],
  order: ['Look at all the pictures.', 'Tap them in the right order.', 'Then a toffee drops in the jar.'],
  any: ['Listen to the question.', 'Every answer here is a kind one: tap any.', 'Then a toffee drops in the jar.'],
} as const;

const HOW = {
  letter: 'Tap the right letter.',
  number: 'Tap the right number.',
  pick: 'Tap the right picture.',
  listen: 'Listen, then tap the right picture.',
  reveal: 'Tap the picture to hear about it.',
  count: 'Tap each one and count with me.',
  speak: 'Say it out loud. I am listening.',
  sort: 'Tap a picture, then tap its basket.',
  paint: 'Tap a paint pot, then tap the picture.',
  feed: 'Tap the food to feed the animal.',
  position: 'Tap the spot where it should go.',
  cups: 'Watch the ball. Then tap its cup.',
  memory: 'Tap two pictures that are the same.',
  jigsaw: 'Tap each piece to put it in the picture.',
  timer: 'Stand up and do it with me!',
  clap: 'Tap the big button and clap along.',
  trace: 'Put your finger on the green dot and follow the letter.',
  draw: 'Draw anything you like. Then tap the green tick.',
  order: 'Tap them in the right order.',
  any: 'Tap the one you like.',
  pop: 'Pop the right balloons.',
  same: 'Tap the one that is the same.',
  fits: 'Tap the shape that fits the hole.',
  shadow: 'Tap the picture that makes the shadow.',
} as const;

export const HOW_TO_LINES: readonly string[] = Object.values(HOW);

// ---------------------------------------------------------------------------------------------
// One builder per kind of card

function rounds(
  a: Level1Activity,
  r: Round[],
  how: string,
  guide: readonly string[],
  question?: string,
): Plan {
  return { mode: 'rounds', rounds: r, question: question ?? r[0]?.say ?? questionOf(a), howTo: how, guide: [...guide] };
}

function tapReveal(a: Level1Activity, p: P): Plan {
  const kind = str(p, 'kind');
  const q = questionOf(a);
  const subject = str(p, 'subject');
  const quotes = a.quotes.map(fixLine);
  const afterAt = (i: number) => (quotes[i] ? { after: quotes[i] } : {});
  if ((kind === 'letter' || kind === 'number') && subject) {
    const taps = Math.min(num(p, 'taps') ?? 3, 3);
    const obj = p['objects'] as { count?: number; name?: string } | undefined;
    const show =
      kind === 'number' && obj?.name
        ? repeat(Math.min(obj.count ?? Number(subject) ?? 1, 10), (i) => pic(obj.name!, i, { one: true }))
        : undefined;
    return rounds(
      a,
      repeat(taps, (i) => ({
        say: i === 0 ? q : `${subject}!`,
        options: [glyph(subject, i)],
        right: 'any' as const,
        ...(show ? { show } : {}),
        ...(i === 0 ? {} : { after: kind === 'number' ? `This is ${subject}!` : `${subject}!` }),
      })),
      HOW.reveal,
      GUIDE.reveal(taps),
    );
  }
  if (kind === 'colour') {
    const colour = (str(p, 'colour') ?? 'red').toLowerCase();
    const items = list(p, 'items');
    const meet: Round[] = items.slice(0, 4).map((it, i) => ({
      say: i === 0 ? q : `${cap(colour)}!`,
      options: [pic(colourOf(it) ? it : `${colour} ${it}`, i)],
      right: 'any' as const,
      after: `${cap(colour)} ${colourOf(it)?.thing ?? it}!`,
    }));
    const other = COLOURS.find((c) => c !== colour && ['blue', 'red', 'yellow', 'green'].includes(c))!;
    const mixed = shuffler(a.id)([pic(`${colour} ball`, 10), pic(`${other} ball`, 11)]);
    const test: Round = {
      say: `Tap the ${colour} ball!`,
      options: mixed,
      right: [mixed.find((o) => o.word?.startsWith(colour))!.id],
    };
    return rounds(a, [...meet, test], HOW.reveal, [...GUIDE.reveal(meet.length), 'Last: tap the ball in the right colour.']);
  }
  const items = kind === 'pictures' || kind === 'shape' ? list(p, 'items') : [];
  const subjects = kind === 'shape' && subject ? [subject, ...items] : items.length > 0 ? items : subject ? [subject] : [];
  if (subjects.length === 0)
    return rounds(a, [{ say: q, options: [pic(a.title)], right: 'any' }], HOW.reveal, GUIDE.reveal(1));
  const taps = kind === 'picture' ? Math.min(num(p, 'taps') ?? 2, 3) : subjects.length;
  return rounds(
    a,
    repeat(Math.min(taps, 6), (i) => {
      const it = subjects[i % subjects.length]!;
      return {
        say: i === 0 ? q : `${thisIs(it)}.`,
        options: [pic(it, i)],
        right: 'any' as const,
        ...afterAt(i),
      };
    }),
    HOW.reveal,
    GUIDE.reveal(Math.min(taps, 6)),
  );
}

function choiceLetters(a: Level1Activity, p: P): Plan {
  const targets = list(p, 'targets');
  const choices = taughtChoices(list(p, 'choices'), targets, a.journeyDay);
  const shuffle = shuffler(a.id);
  const pool = targets.length > 0 ? targets : choices;
  const n = Math.min(num(p, 'rounds') ?? 3, 3);
  return rounds(
    a,
    repeat(n, (i) => {
      const t = pool[i % pool.length] ?? choices[0] ?? 'A';
      const opts = shuffle(choices.map((c, j) => glyph(c, j * 10 + i)));
      return {
        say: i === 0 ? fixLine(a.voice) : `Where is ${t}? Tap ${t}!`,
        options: opts,
        right: opts.filter((o) => o.glyph === t).map((o) => o.id),
      };
    }),
    /^[0-9]+$/.test(pool[0] ?? '') ? HOW.number : HOW.letter,
    GUIDE.choose(n),
  );
}

function choiceSizes(a: Level1Activity, p: P): Plan {
  // One thing at two sizes: "teddies" would show a group of teddies, so use the single one.
  const subject = singularOf(str(p, 'subject') ?? 'teddy');
  const big = { ...pic(subject, 0), id: 'big', scale: 1 };
  const small = { ...pic(subject, 1), id: 'small', scale: 0.55 };
  return rounds(
    a,
    [
      { say: 'Tap the BIG one!', options: [big, small], right: ['big'] },
      { say: 'Now tap the SMALL one!', options: [small, big], right: ['small'] },
      { say: 'Where is the BIG one?', options: [small, big], right: ['big'] },
    ],
    HOW.pick,
    GUIDE.choose(3),
    fixLine(a.voice),
  );
}

function choiceOpposites(a: Level1Activity, p: P): Plan {
  const subject = (str(p, 'subject') ?? 'milk').toLowerCase();
  const [first = 'big', second = 'small'] = list(p, 'choices').map((c) => c.toLowerCase());
  const variant = (word: string, id: string): Option => {
    const base = pic(subject, id === 'a' ? 0 : 1);
    if (word === 'empty') return { ...base, id, faded: true, label: word };
    if (word === 'full') return { ...base, id, label: word };
    if (word === 'tall') return { ...base, id, stretchY: 1, label: word };
    if (word === 'long') return { ...base, id, stretchX: 1, label: word };
    if (word === 'short')
      return first === 'long'
        ? { ...base, id, stretchX: 0.45, label: word }
        : { ...base, id, stretchY: 0.5, label: word };
    return { ...base, id, label: word };
  };
  const A = variant(first, 'a');
  const B = variant(second, 'b');
  const shuffle = shuffler(a.id);
  const n = Math.min((num(p, 'rounds') ?? 2) + 1, 4);
  return rounds(
    a,
    repeat(n, (i) => {
      const want = i % 2 === 0 ? A : B;
      return {
        say: `Tap the ${want.label!.toUpperCase()} one!`,
        options: shuffle([A, B]),
        right: [want.id],
      };
    }),
    HOW.pick,
    GUIDE.choose(n),
    fixLine(a.voice),
  );
}

const GOES_WITH_POOL = ['see', 'hear', 'shoes', 'teeth', 'hands', 'candles', 'yellow', 'red', 'saucer'];

function choiceGoesWith(a: Level1Activity, p: P): Plan {
  const subject = str(p, 'subject') ?? 'eyes';
  const answer = str(p, 'answer') ?? list(p, 'choices')[0] ?? 'see';
  const shuffle = shuffler(a.id);
  const asOption = (w: string, i: number) => (COLOR_HEX[w] ? swatch(w, i) : pic(w, i, { label: w }));
  const colours = taughtBy(a.journeyDay, 'colours');
  const pool = GOES_WITH_POOL.filter((w) => w !== answer && w !== subject && (!COLOR_HEX[w] || colours.includes(w)));
  const wrong = shuffle(pool).slice(0, 2);
  const yes = cheer(a, /^yes/i) ?? `Yes! ${cap(subject)} and ${answer}!`;
  const n = Math.min(num(p, 'rounds') ?? 2, 2);
  return rounds(
    a,
    repeat(n, (i) => {
      const opts = shuffle([asOption(answer, i), ...wrong.map((w, j) => asOption(w, 10 * (j + 1) + i))]);
      return {
        say: fixLine(a.voice),
        show: [pic(subject, 99)],
        options: opts,
        right: opts.filter((o) => o.word === answer).map((o) => o.id),
        after: yes,
      };
    }),
    HOW.pick,
    GUIDE.choose(n),
  );
}

const FEELINGS = ['happy', 'sad', 'angry', 'scared'];

function choiceFeelings(a: Level1Activity, p: P): Plan {
  const feelings = list(p, 'choices').length > 0 ? list(p, 'choices').map((c) => c.toLowerCase()) : FEELINGS;
  const shuffle = shuffler(a.id);
  const asked = shuffle(feelings).slice(0, 3);
  return rounds(
    a,
    asked.map((f, i) => {
      const opts = shuffle(feelings.map((x, j) => pic(x, j * 10 + i, { label: x })));
      return {
        say: `Which face is ${f}? Tap ${f}!`,
        options: opts,
        right: opts.filter((o) => o.word === f).map((o) => o.id),
        after: `Yes! That face is ${f}.`,
      };
    }),
    HOW.pick,
    GUIDE.choose(asked.length),
    'How do they feel? Look at the faces!',
  );
}

function choiceManners(a: Level1Activity): Plan {
  return rounds(
    a,
    [
      {
        say: 'A friend gives you a toy. What do you say?',
        show: [pic('gift', 9)],
        // two cards, so the child really picks the words (the curriculum's answer is "Thank you")
        options: shuffler(a.id)([pic('thank_you', 0, { label: 'Thank you' }), pic('sorry', 1, { label: 'Sorry' })]),
        right: ['thank_you-0'],
        after: 'Thank you! Well done!',
      },
    ],
    'Tap Thank you!',
    ['Listen to the little story.', 'Tap "Thank you" and say it out loud together.', 'Then a toffee drops in the jar.'],
  );
}

function choiceSafety(a: Level1Activity): Plan {
  const opts = shuffler(a.id)([
    pic('cup', 0, { label: 'cup' }),
    pic('spoon', 1, { label: 'spoon' }),
    pic('apple', 2, { label: 'apple' }),
    pic('stove', 3, { label: 'hot stove' }),
    pic('iron', 4, { label: 'hot iron' }),
  ]);
  return rounds(
    a,
    [
      {
        say: 'Tap the things that are safe to touch!',
        options: opts,
        right: opts.filter((o) => !/hot/.test(o.label ?? '')).map((o) => o.id),
        need: 3,
        after: 'Well done! Hot things, we do not touch.',
      },
    ],
    'Tap the safe things. Not the hot ones!',
    ['Find the things that are safe to touch.', 'The stove and the iron are hot: they wobble.', 'Find all 3 safe things for a toffee.'],
    "Hot! Don't touch!",
  );
}

const SHAPE_THINGS: Record<string, string[]> = {
  circle: ['clock', 'roti', 'wheel', 'ball', 'plate'],
  triangle: ['samosa', 'roof'],
  square: ['box', 'block'],
};

function choiceShapeInScene(a: Level1Activity, p: P): Plan {
  const items = list(p, 'items');
  const shape = /triangle/i.test(a.title) ? 'triangle' : /square/i.test(a.title) ? 'square' : 'circle';
  const shuffle = shuffler(a.id);
  const wrong = shuffle(Object.entries(SHAPE_THINGS).filter(([s]) => s !== shape).flatMap(([, w]) => w)).slice(0, 2);
  const opts = shuffle([...items.map((w, i) => pic(w, i, { label: w })), ...wrong.map((w, i) => pic(w, 10 + i, { label: w }))]);
  return rounds(
    a,
    [
      {
        say: `Find the things shaped like a ${shape}! Tap them all.`,
        show: [pic(shape, 99)],
        options: opts,
        right: opts.filter((o) => items.includes(o.word ?? '')).map((o) => o.id),
        need: items.length,
        after: `Yes! They are ${shape}s.`,
      },
    ],
    HOW.pick,
    [`Find every ${shape} in the picture.`, 'Tap each one.', 'Then a toffee drops in the jar.'],
    fixLine(a.voice),
  );
}

const ANIMAL_SOUNDS: Record<string, string> = {
  moo: 'cow',
  baa: 'sheep',
  woof: 'dog',
  meow: 'cat',
  quack: 'duck',
  oink: 'pig',
  roar: 'lion',
  cluck: 'hen',
  ribbit: 'frog',
  buzz: 'bee',
  tweet: 'bird',
  hoot: 'owl',
};

function audioChoice(a: Level1Activity, p: P): Plan {
  const kind = str(p, 'kind');
  const choices = list(p, 'choices');
  const shuffle = shuffler(a.id);
  const n = Math.min(num(p, 'rounds') ?? 2, 3);
  let rightWord: string | undefined;
  let ask = fixLine(a.voice);
  if (kind === 'first-sound') {
    const sound = (str(p, 'sound') ?? '').toLowerCase();
    rightWord = choices.find((c) => c.toLowerCase().startsWith(sound));
    ask = `Which one starts with ${sound.toUpperCase()}?`;
  } else if (kind === 'animal-sound') {
    // "choo-choo" is looked up as "choochoo" but said and shown as "choo choo".
    const raw = (str(p, 'sound') ?? '').toLowerCase();
    const key = raw.replace(/[^a-z]/g, '');
    const sound = raw.replace(/[^a-z]+/g, ' ').trim();
    rightWord = choices.find((c) => ANIMAL_SOUNDS[key] === c.toLowerCase()) ?? choices[0];
    ask = /^listen/i.test(fixLine(a.voice)) ? `${cap(sound)}! Who says ${sound}?` : `Listen! ${cap(sound)}! Who says ${sound}?`;
  } else if (kind === 'special-sound') {
    rightWord = choices.find((c) => /x$/i.test(c)) ?? choices[0];
    ask = 'Which one ends with X, like box?';
  }
  if (!rightWord || choices.length < 2)
    return rounds(a, [{ say: fixLine(a.voice), options: choices.map((c, i) => pic(c, i)), right: 'any' }], HOW.listen, GUIDE.choose(1));
  const yes = cheer(a, /^(right|yes)/i);
  return rounds(
    a,
    repeat(n, (i) => {
      const opts = shuffle(choices.map((c, j) => pic(c, j * 10 + i)));
      return {
        // The first round must contain the clue too ("Moo!"), not only "Who makes this sound?".
        say:
          i === 0 && fixLine(a.voice).includes('?') && (kind !== 'animal-sound' || fixLine(a.voice).includes(ask))
            ? fixLine(a.voice)
            : i === 0
              ? `${fixLine(a.voice)} ${ask}`
              : ask,
        options: opts,
        right: opts.filter((o) => o.word === rightWord).map((o) => o.id),
        ...(yes ? { after: yes } : {}),
      };
    }),
    HOW.listen,
    GUIDE.choose(n),
    fixLine(a.voice),
  );
}

function countTap(a: Level1Activity, p: P): Plan {
  const object = str(p, 'object') ?? 'ball';
  const total = Math.max(1, Math.min(20, num(p, 'total') ?? 3));
  // "tidying toys" is counted as toys: each tile shows one thing, never an action picture.
  const thing = object
    .split(/\s+/)
    .filter((w) => !/ing$/.test(w) || ING_NOUNS.test(w))
    .join(' ') || object;
  const shuffle = shuffler(a.id);
  const wrongN = total > 1 ? total - 1 : total + 1;
  const opts = shuffle([glyph(String(total), 0), glyph(String(wrongN), 1)]);
  return {
    mode: 'count',
    word: thing,
    total,
    ask: {
      say: `How many ${nounFor(object, true)}? Tap the number!`,
      options: opts,
      right: [opts.find((o) => o.glyph === String(total))!.id],
      after: `Yes! ${total} ${nounFor(object, total !== 1)}!`,
    },
    // "Tap and count with me! One… two…": the counting words are left out, as the voice counts each
    // tap anyway (and a row of 1 duck would hear "one, two").
    question: questionOf(a, 'Tap and count with me!').replace(/\s*One\s*[…,.]+\s*two\s*[…,.!]*\s*$/i, '').trim(),
    howTo: HOW.count,
    guide: [...GUIDE.count],
  };
}

function paint(a: Level1Activity, p: P): Plan {
  const picture = str(p, 'picture') ?? a.title.replace(/^.*colour the\s+/i, '');
  // Spoken name: "orange (the fruit)" is said as "orange".
  const said = picture.replace(/\s*\([^)]*\)/g, '').trim();
  const colours = list(p, 'colours');
  const answer = str(p, 'answerColour')?.toLowerCase() ?? null;
  const pots = (colours.length > 0 ? colours : ['red', 'yellow', 'blue']).map((c, i) => swatch(c.toLowerCase(), i));
  const name = paintName(said);
  const lovely = isPlural(name) || MASS_NOUNS.has(name.toLowerCase()) ? `What lovely ${name}!` : `What a lovely ${name}!`;
  const yes = cheer(a, /^yes/i) ?? (answer ? `Yes! ${thingIs(said)} ${answer}!` : lovely);
  const no = a.quotes.map(fixLine).find((q) => /try again/i.test(q)) ?? (answer ? `Look again. ${thingIs(said)} ${answer}!` : 'Try another colour!');
  return {
    mode: 'paint',
    picture,
    pots,
    answer,
    yes,
    no,
    question: answer
      ? `What colour ${isPlural(said) ? `are ${said}` : `is ${articleFor(said)} ${said}`}? Let's colour ${isPlural(said) ? 'them' : 'it'}!`
      : `Let's colour the ${name}!`,
    howTo: HOW.paint,
    guide: [...GUIDE.paint],
  };
}

function dragBuild(a: Level1Activity, p: P): Plan {
  const food = str(p, 'food') ?? 'apples';
  const animal = str(p, 'animal') ?? 'monkey';
  const total = Math.min(num(p, 'total') ?? 5, 10);
  const target = Math.min(num(p, 'target') ?? 3, total);
  const one = food.replace(/s$/, '');
  return {
    mode: 'feed',
    animal,
    food,
    total,
    target,
    full: `I'm full! Only ${target}.`,
    question: `The ${animal} wants ${target} ${target === 1 ? one : food}! Can you feed it?`,
    howTo: HOW.feed,
    guide: [...GUIDE.feed(target)],
  };
}

/** The picture on each sorting basket, by the basket's name in the cards. */
export const SORT_SIGNS: Record<string, string> = {
  'things on my face': 'face',
  'things on my body': 'body',
  fruits: 'fruit',
  vegetables: 'vegetables',
  'birds that fly': 'sky',
  'birds that swim': 'water',
  'things we eat': 'plate',
  'things we wear': 'scarf',
  'party things': 'gifts',
  'everyday things': 'house',
  'on the road': 'road_sign',
  'in the sky': 'clouds',
  kitchen: 'stove',
  bedroom: 'bed',
  jungle: 'tree',
  water: 'water',
  'healthy food': 'fruit',
  'sometimes food': 'birthday_cake',
  'happy faces': 'happy',
  'sad faces': 'sad',
  farm: 'farmer',
  home: 'house',
  'can fly': 'clouds',
  'can crawl': 'grass',
};

function dragSort(a: Level1Activity, p: P): Plan {
  const kind = str(p, 'kind');
  const baskets = list(p, 'baskets');
  const shuffle = shuffler(a.id);
  if (kind === 'colours') {
    // Real baskets painted in each colour (a red basket for the red balls), not flat colour discs.
    const bins = baskets.map((c): Option => ({ id: `bin-${c}`, word: `${c.toLowerCase()} basket`, label: c.toLowerCase() }));
    const items = shuffle(
      baskets.flatMap((c, i) => [0, 1].map((k) => ({ option: pic(`${c.toLowerCase()} ball`, i * 10 + k), bin: `bin-${c}` }))),
    );
    return {
      mode: 'sort',
      items,
      bins,
      question: 'Same colour, same basket! Put each ball in its colour.',
      howTo: HOW.sort,
      guide: [...GUIDE.sort],
    };
  }
  // Categories: the cards list the first basket's things first, then the second basket's.
  const items = list(p, 'items');
  const half = Math.ceil(items.length / 2);
  // Each basket shows a picture sign (a 2-year-old cannot read "things on my face"), never one of the things to sort.
  const bins = baskets.slice(0, 2).map((b, i) => ({ id: `bin-${i}`, word: SORT_SIGNS[b.toLowerCase()] ?? 'basket', label: b }));
  return {
    mode: 'sort',
    items: shuffle(items.map((w, i) => ({ option: pic(w, i, { label: w }), bin: `bin-${i < half ? 0 : 1}` }))),
    bins,
    question: `Sort them: ${baskets[0] ?? ''} or ${baskets[1] ?? ''}?`,
    howTo: HOW.sort,
    guide: [...GUIDE.sort],
  };
}

const POSITION_LINE: Record<PositionWord, (m: string, p: string) => string> = {
  in: (m, p) => `Put the ${m} IN the ${p}!`,
  out: (m, p) => `Now put it OUT of the ${p}!`,
  on: (m, p) => `Put the ${m} ON the ${p}!`,
  under: (m, p) => `Now put it UNDER the ${p}!`,
  up: (m, p) => `Put the ${m} UP in the ${p}!`,
  down: (m, p) => `Now put it DOWN by the ${p}!`,
  'next to': (m, p) => `Put the ${m} NEXT TO the ${p}!`,
  behind: (m, p) => `Now put it BEHIND the ${p}!`,
  left: (m, p) => `Put the ${m} on the LEFT of the ${p}!`,
  right: (m, p) => `Now put it on the RIGHT of the ${p}!`,
};
const POSITION_DONE: Record<PositionWord, string> = {
  in: 'IN!',
  out: 'OUT!',
  on: 'ON!',
  under: 'UNDER!',
  up: 'UP!',
  down: 'DOWN!',
  'next to': 'NEXT TO!',
  behind: 'BEHIND!',
  left: 'LEFT!',
  right: 'RIGHT!',
};

function dragMatch(a: Level1Activity, p: P): Plan {
  const kind = str(p, 'kind');
  const shuffle = shuffler(a.id);
  if (kind === 'position') {
    const mover = str(p, 'mover') ?? 'ball';
    const place = str(p, 'place') ?? 'box';
    const words = list(p, 'words').filter((w): w is PositionWord => w in POSITION_LINE);
    const pair = words.length >= 2 ? words : (['in', 'out'] as PositionWord[]);
    const n = Math.min(num(p, 'rounds') ?? 4, 4);
    return {
      mode: 'position',
      mover,
      place,
      rounds: repeat(n, (i) => {
        const w = pair[i % pair.length]!;
        return { word: w, say: POSITION_LINE[w](mover, place), after: `Yes! ${POSITION_DONE[w]}` };
      }),
      question: POSITION_LINE[pair[0]!](mover, place),
      howTo: HOW.position,
      guide: [...GUIDE.position],
    };
  }
  if (kind === 'letter-case') {
    const pairs = (p['pairs'] as string[][] | undefined) ?? [];
    const letter = str(p, 'letter') ?? pairs[0]?.[1] ?? 'A';
    const small = letter.toLowerCase();
    const otherSmall = 'abcdefghijklmnopqrstuvwxyz'.split('').filter((c) => c !== small);
    const n = Math.min(num(p, 'rounds') ?? 3, 3);
    return rounds(
      a,
      repeat(n, (i) => {
        const opts = shuffle([glyph(small, i), glyph(otherSmall[(i * 7 + small.charCodeAt(0)) % 25]!, 10 + i)]);
        return {
          say: `Big ${letter}! Where is small ${small}?`,
          show: [glyph(letter, 99)],
          options: opts,
          right: opts.filter((o) => o.glyph === small).map((o) => o.id),
          after: `Big ${letter}, small ${small}!`,
        };
      }),
      HOW.letter,
      GUIDE.choose(n),
      fixLine(a.voice),
    );
  }
  if (kind === 'same-picture') {
    const subject = str(p, 'subject') ?? 'ball';
    // "the other happy face", "the other sleeping picture" (never "the other happy")
    const name = paintName(subject);
    const cards = Math.min(num(p, 'cards') ?? 2, 4);
    const n = Math.min(num(p, 'rounds') ?? 3, 3);
    return rounds(
      a,
      repeat(n, (i) => {
        const opts = shuffle([pic(subject, i), ...others([subject], cards - 1, shuffle).map((w, j) => pic(w, 10 * (j + 1) + i))]);
        return {
          say: `Find the same one! Where ${isPlural(name) ? 'are' : 'is'} the other ${name}?`,
          show: [pic(subject, 99)],
          options: opts,
          right: opts.filter((o) => o.word === subject).map((o) => o.id),
          after: `Same ${name}!`,
        };
      }),
      HOW.same,
      GUIDE.choose(n),
    );
  }
  if (kind === 'shadows') {
    const items = list(p, 'items');
    return rounds(
      a,
      items.slice(0, 4).map((it, i) => {
        const opts = shuffle(items.map((w, j) => pic(w, j * 10 + i)));
        return {
          say: 'Whose shadow is this?',
          show: [pic(it, 99, { silhouette: true })],
          options: opts,
          right: opts.filter((o) => o.word === it).map((o) => o.id),
          // "Yes! The cow!", but "Yes! Happy!" and "Yes! Brushing teeth!" for feelings and actions
          after: /ing\b|\btime$|^(happy|sad|angry|scared|sleepy|excited|surprised|tired)$/i.test(it) ? `Yes! ${cap(it)}!` : `Yes! The ${it}!`,
        };
      }),
      HOW.shadow,
      ['Look at the dark shadow.', 'Tap the picture that makes that shadow.', 'Match them all for a toffee.'],
      'Can you find its shadow?',
    );
  }
  if (kind === 'shape-holes') {
    const shapes = list(p, 'shapes');
    return rounds(
      a,
      shapes.map((s, i) => {
        const opts = shuffle(shapes.map((w, j) => pic(w, j * 10 + i, { label: w })));
        return {
          say: `Which shape fits this hole?`,
          show: [pic(s, 99, { silhouette: true })],
          options: opts,
          right: opts.filter((o) => o.word === s).map((o) => o.id),
          after: `${cap(s)} fits!`,
        };
      }),
      HOW.fits,
      ['Look at the hole.', 'Tap the shape that fits it.', 'Fill every hole for a toffee.'],
      'Put the shapes in their homes!',
    );
  }
  const items = list(p, 'items').concat(list(p, 'shapes'));
  // Pairs: each picture goes with its partner (eyes and see, cow and calf). See level1/partners.json.
  const partners = level1Partners(items);
  if (partners) {
    const bins = partners.map((m, i): Option => {
      const base = m.colour ? swatch(m.colour, 50 + i) : pic(m.picture ?? m.partner, 50 + i, m.scale ? { scale: m.scale } : {});
      return { ...base, id: `bin-${i}`, label: m.partner };
    });
    return {
      mode: 'sort',
      items: shuffle(items.map((w, i) => ({ option: pic(w, i), bin: `bin-${i}`, after: partners[i]!.say }))),
      bins: shuffle(bins),
      question: questionOf(a, 'Find the partner!'),
      howTo: 'Tap a picture, then tap its partner below.',
      guide: ['Tap a picture at the top to pick it up.', 'Then tap the picture below that goes with it.', 'Match them all for a toffee.'],
    };
  }
  // No partners known: played as "find the same picture".
  const bins = items.map((w, i) => ({ ...pic(w, 50 + i), id: `bin-${i}` }));
  return {
    mode: 'sort',
    items: shuffle(items.map((w, i) => ({ option: pic(w, i), bin: `bin-${i}` }))),
    bins,
    question: 'Find the same picture! Match them up.',
    howTo: 'Tap a picture, then tap the same one below.',
    guide: ['Tap a picture at the top to pick it up.', 'Then tap the same picture below.', 'Match them all for a toffee.'],
  };
}

function peekaboo(a: Level1Activity, p: P): Plan {
  const kind = str(p, 'kind');
  const shuffle = shuffler(a.id);
  if (kind === 'peek') {
    const subject = str(p, 'subject') ?? 'cat';
    const n = Math.min(num(p, 'rounds') ?? 3, 3);
    const yes = `Peekaboo! It's the ${subject}!`;
    return rounds(
      a,
      repeat(n, (i) => {
        const opts = shuffle([pic(subject, i), ...others([subject], 1, shuffle).map((w) => pic(w, 10 + i))]);
        return {
          say: 'Who is hiding? Tap who it is!',
          show: [pic(subject, 99, { silhouette: true })],
          options: opts,
          right: opts.filter((o) => o.word === subject).map((o) => o.id),
          after: yes,
        };
      }),
      HOW.pick,
      ['Look at the shadow hiding there.', 'Tap who is hiding.', 'Peekaboo! Then a toffee.'],
      fixLine(a.voice),
    );
  }
  const cups = Math.min(num(p, 'cups') ?? 2, 3);
  const later = Math.min(num(p, 'laterCups') ?? cups, 3);
  return {
    mode: 'cups',
    cupsPerRound: [cups, cups, later],
    hidden: 'ball',
    question: 'Watch the ball! Which cup is it under?',
    howTo: HOW.cups,
    guide: [...GUIDE.cups],
  };
}

function sequence(a: Level1Activity, p: P): Plan {
  const shuffle = shuffler(a.id);
  if (str(p, 'kind') === 'stack') {
    const n = Math.min(num(p, 'count') ?? 3, 4);
    const ordered = repeat(n, (i) => ({ ...pic('cup', i), id: `cup${i}`, scale: 1 - i * (0.5 / Math.max(1, n - 1)) }));
    return rounds(
      a,
      [{ say: 'Biggest at the bottom! Tap the biggest cup first.', options: shuffle(ordered), right: ordered.map((o) => o.id), ordered: true, need: n, after: 'What a tall tower!' }],
      'Tap the cups from biggest to smallest.',
      ['Find the biggest cup and tap it.', 'Then the next biggest, down to the smallest.', 'The tower is built, then a toffee.'],
      'Find the biggest one first!',
    );
  }
  const steps = list(p, 'steps');
  const ordered = steps.map((s, i) => pic(s, i, { label: s }));
  return rounds(
    a,
    [{ say: `What comes first? ${steps.map(cap).join(', ')}. Tap them in order!`, options: shuffle(ordered), right: ordered.map((o) => o.id), ordered: true, need: ordered.length, after: 'Yes! That is the right order.' }],
    HOW.order,
    [...GUIDE.order],
    questionOf(a, 'What comes first?'),
  );
}

const JIGSAW_PICTURES = ['cat', 'dog', 'duck', 'cow', 'fish', 'elephant', 'lion', 'rabbit', 'car', 'bus', 'apple', 'teddy'];
const TOYS = ['ball', 'teddy', 'car', 'doll', 'kite', 'drum', 'block', 'boat'];

function brainGame(a: Level1Activity, p: P): Plan {
  const shuffle = shuffler(a.id);
  const shown = Math.min(num(p, 'shown') ?? 3, 4);
  return rounds(
    a,
    repeat(3, (i) => {
      const toys = shuffle(TOYS).slice(0, shown);
      const missing = toys[i % toys.length]!;
      const opts = shuffle([pic(missing, 10 + i), ...shuffle(TOYS.filter((t) => !toys.includes(t))).slice(0, 1).map((w) => pic(w, 20 + i))]);
      return {
        say: "Look! One toy is gone. What's missing?",
        // First every toy, to remember; then one is gone.
        before: toys.map((t, j) => pic(t, 40 + j)),
        beforeSay: 'Look carefully!',
        show: toys.filter((t) => t !== missing).map((t, j) => pic(t, 30 + j)),
        options: opts,
        right: opts.filter((o) => o.word === missing).map((o) => o.id),
        after: `Yes! The ${missing} was missing.`,
      };
    }),
    HOW.pick,
    ['Look at all the toys.', 'One toy goes away. Which toy is missing? Tap it below.', 'Three rounds, then a toffee.'],
    "What's missing? Let's think!",
  );
}

/** The activity a "Quick replay" card replays (its own words: question, cheers, hints). */
export function replayed(a: Level1Activity): Level1Activity | undefined {
  if (!a.replayOf) return undefined;
  return getLevel1Day(a.replayOf.journeyDay)?.activities.find((x) => x.id === a.replayOf?.activityId);
}

/**
 * The game for one activity. A "Quick replay" card plays the original game in its short form: its
 * own voice line is only "Do you remember this one? Let's play it again!", so the questions and
 * cheers come from the original activity and "Let's play it again!" is said before the question.
 */
export function derivePlan(a: Level1Activity): Plan {
  const original = replayed(a);
  if (!original) return planFor(a);
  const plan = planFor({ ...a, voice: original.voice, quotes: original.quotes, wrongHint: original.wrongHint });
  return { ...plan, intro: REPLAY_INTRO };
}

export const REPLAY_INTRO = "Let's play it again!";

function planFor(a: Level1Activity): Plan {
  const p = a.params as P;
  const kind = str(p, 'kind');
  switch (a.component) {
    case 'tap_reveal':
      return tapReveal(a, p);
    case 'choice':
      if (kind === 'letters') return choiceLetters(a, p);
      if (kind === 'sizes') return choiceSizes(a, p);
      if (kind === 'opposites') return choiceOpposites(a, p);
      if (kind === 'goes-with') return choiceGoesWith(a, p);
      if (kind === 'feelings') return choiceFeelings(a, p);
      if (kind === 'manners') return choiceManners(a);
      if (kind === 'safety-scene') return choiceSafety(a);
      if (kind === 'shape-in-scene') return choiceShapeInScene(a, p);
      return rounds(a, [{ say: fixLine(a.voice), options: list(p, 'choices').map((c, i) => pic(c, i, { label: c })), right: 'any' }], HOW.any, GUIDE.any);
    case 'audio_choice':
      return audioChoice(a, p);
    case 'count_tap':
      return countTap(a, p);
    case 'voice_answer':
      return {
        mode: 'speak',
        word: str(p, 'word'),
        glyph: str(p, 'letter'),
        pauseMs: (num(p, 'waitSeconds') ?? 3) * 1000,
        question: fixLine(a.voice),
        howTo: HOW.speak,
        guide: [...GUIDE.speak],
      };
    case 'trace': {
      const g = str(p, 'glyph') ?? a.title.replace(/^.*trace the (letter |number )?/i, '');
      // Every letter starts at its top except e, which starts in the middle (at the green dot).
      const where = g === 'e' ? 'Start at the green dot.' : 'Start at the top.';
      return { mode: 'draw', glyph: g, question: `Let's draw ${g}! ${where}`, howTo: HOW.trace, guide: [...GUIDE.trace] };
    }
    case 'free_draw':
      return { mode: 'draw', question: "Let's paint! Draw anything you like.", howTo: HOW.draw, guide: [...GUIDE.draw] };
    case 'paint':
      return paint(a, p);
    case 'bubble_pop': {
      const colour = (str(p, 'colour') ?? 'red').toLowerCase();
      const given = (str(p, 'distractor') ?? 'blue').toLowerCase();
      const known = taughtBy(a.journeyDay, 'colours').filter((c) => c !== colour);
      const other = known.length === 0 || known.includes(given) ? given : known[0]!;
      const second = known.find((c) => c !== other);
      const wrongs = second ? [other, second] : [other];
      const pops = Math.min(num(p, 'pops') ?? 3, 5);
      const shuffle = shuffler(a.id);
      return rounds(
        a,
        repeat(pops, (i) => {
          const opts = shuffle([{ ...swatch(colour, i), label: undefined }, ...wrongs.map((w, j) => ({ ...swatch(w, i + 10 * (j + 1)), label: undefined }))]);
          return { say: i === 0 ? fixLine(a.voice) : `Pop ${colour}!`, options: opts, right: opts.filter((o) => o.word === colour).map((o) => o.id), after: `${cap(colour)}!` };
        }),
        HOW.pop,
        [`Pop only the ${colour} balloons.`, 'Other colours just wiggle.', `Pop ${pops} for a toffee.`],
      );
    }
    case 'fine_motor_game': {
      const shuffle = shuffler(a.id);
      const balloons = shuffle(['red', 'blue', 'yellow', 'green', 'purple', 'orange']).map((c, i) => ({ ...swatch(c, i), label: undefined }));
      return rounds(
        a,
        [{ say: 'Pop all the balloons with one finger!', options: balloons, right: 'any', need: balloons.length, after: 'Pop pop pop! All gone!' }],
        'Tap every balloon to pop it.',
        ['Use one finger, like a pointer.', 'Pop every balloon.', 'Then a toffee drops in the jar.'],
      );
    }
    case 'drag_build':
      return dragBuild(a, p);
    case 'drag_sort':
      return dragSort(a, p);
    case 'drag_match':
      return dragMatch(a, p);
    case 'peekaboo_cups':
      return peekaboo(a, p);
    case 'sequence':
      return sequence(a, p);
    case 'memory_pairs': {
      const items = list(p, 'items').slice(0, Math.min(num(p, 'pairs') ?? 2, 4));
      return { mode: 'memory', items, question: 'Find two that are the same!', howTo: HOW.memory, guide: [...GUIDE.memory] };
    }
    case 'jigsaw': {
      const n = Math.min(num(p, 'pieces') ?? 2, 6);
      const picture = JIGSAW_PICTURES[a.journeyDay % JIGSAW_PICTURES.length]!;
      return { mode: 'jigsaw', picture, pieces: n, question: `A puzzle with ${n} pieces! Let's build the ${picture}.`, howTo: HOW.jigsaw, guide: [...GUIDE.jigsaw] };
    }
    case 'brain_game':
      return brainGame(a, p);
    case 'move_timer': {
      if (kind === 'moves') {
        const moves = list(p, 'moves').slice(0, 3);
        const secs = Math.min(num(p, 'seconds') ?? 10, 10);
        return {
          mode: 'timer',
          steps: moves.map((m) => ({ say: `${cap(m)}!`, option: pic(m.split(' ').pop() ?? m, 0), seconds: secs })),
          question: 'Get up and move! Copy the animals.',
          howTo: HOW.timer,
          guide: [...GUIDE.timer],
        };
      }
      if (kind === 'freeze-dance')
        return {
          mode: 'timer',
          steps: [
            { say: 'Dance, dance, dance!', seconds: 8 },
            { say: 'Freeze! Stay still like a statue!', seconds: 4 },
            { say: 'Dance again!', seconds: 8 },
            { say: 'Freeze!', seconds: 4 },
          ],
          question: 'Freeze dance! Dance, and stop when I say freeze!',
          howTo: HOW.timer,
          guide: ['Dance while the ring goes round.', 'When the voice says FREEZE, stand very still.', 'Then a toffee drops in the jar.'],
        };
      const example = str(p, 'example') ?? 'Clap, then jump!';
      return {
        mode: 'timer',
        steps: [
          { say: example, seconds: 6 },
          { say: 'Touch your nose, then spin around!', seconds: 6 },
          { say: 'Stomp, then sit down!', seconds: 6 },
        ],
        question: 'Do what I say! Listen carefully.',
        howTo: HOW.timer,
        guide: ['Listen to the two things to do.', 'Do the first, then the second.', 'Three times, then a toffee.'],
      };
    }
    case 'instrument': {
      const pads = [
        pic('drum', 0, { sound: 'drum', label: 'drum' }),
        pic('bell', 1, { sound: 'bell', label: 'bell' }),
        // the curriculum names a drum, bells and a xylophone for every "Play the drum" activity
        pic('xylophone', 2, { sound: 'xylophone', label: 'xylophone' }),
      ];
      return rounds(
        a,
        pads.map((pad, i) => ({
          say: `Tap the ${pad.label}!`,
          options: shuffler(a.id + i)(pads),
          right: [pad.id],
          need: 1,
          after: `That is the ${pad.label}!`,
        })),
        'Tap the instrument the voice asks for.',
        ['Each instrument makes its own sound.', 'Tap the one the voice asks for.', 'Then a toffee drops in the jar.'],
        "Let's make music! Listen to each one.",
      );
    }
    case 'instrument_beats':
    case 'song_player':
      return {
        mode: 'clap',
        taps: 8,
        sound: 'clap',
        question: a.component === 'song_player' ? 'Action rhyme! Clap along with me!' : "Clap the beat! Let's clap together!",
        howTo: HOW.clap,
        guide: [...GUIDE.clap],
      };
    case 'story': {
      const question = str(p, 'question') ?? 'Where is the cat?';
      const who = /where is the (\w+)/i.exec(question)?.[1]?.toLowerCase() ?? 'cat';
      const shuffle = shuffler(a.id);
      const opts = shuffle([pic(who, 0), ...others([who], 2, shuffle).map((w, i) => pic(w, i + 1))]);
      return rounds(
        a,
        [{ say: question, options: opts, right: opts.filter((o) => o.word === who).map((o) => o.id), after: `There is the ${who}!` }],
        HOW.pick,
        GUIDE.choose(1),
        `Picture story! ${question}`,
      );
    }
    case 'pretend_scene': {
      const opts = [pic('friend', 0, { label: 'Give a hug' }), pic('teddy', 1, { label: 'Share a toy' })];
      return rounds(
        a,
        [{ say: 'Our friend is sad. How can we help? Tap one!', show: [pic('sad', 9)], options: opts, right: 'any', after: 'That is so kind!' }],
        'Tap a kind way to help.',
        [...GUIDE.any],
      );
    }
    default:
      return rounds(a, [{ say: fixLine(a.voice), options: [pic(a.title)], right: 'any' }], HOW.reveal, GUIDE.reveal(1));
  }
}

/**
 * Every line a plan can say that depends on its own data (for the recorded-voice list). The fixed
 * lines (praise, numbers, letters, GAME_LINES) are listed once in scripts/voice-lines.ts.
 */
export function spokenLines(plan: Plan): string[] {
  const out = [plan.question, plan.howTo, `${plan.question} ${plan.howTo}`];
  const add = (...xs: (string | undefined)[]) => xs.forEach((x) => x && out.push(x));
  const nameOf = (o: Option) => o.label ?? o.glyph ?? o.word;
  add(plan.intro);
  switch (plan.mode) {
    case 'rounds':
      for (const r of plan.rounds) {
        add(r.say, r.after, r.beforeSay, `${r.say} ${plan.howTo}`);
        for (const o of r.options) if (o.glyph) add(o.glyph.toUpperCase());
      }
      break;
    case 'count':
      add(plan.ask?.say, plan.ask?.after, `${plan.ask?.say ?? ''} ${plan.howTo}`.trim());
      break;
    case 'sort':
      plan.items.forEach((i) => add(`${nameOf(i.option) ?? ''}.`, i.after));
      // a matched pair says its own line ("Eyes and see!"); otherwise the basket's name
      if (!plan.items.some((i) => i.after)) plan.bins.forEach((b) => add(b.label ? `${b.label}!` : undefined));
      break;
    case 'paint':
      add(plan.yes, plan.no);
      plan.pots.forEach((o) => add(`${o.word ?? ''}!`));
      break;
    case 'feed':
      add(plan.full);
      break;
    case 'position':
      plan.rounds.forEach((r) => add(r.say, r.after, `${r.say} ${plan.howTo}`));
      break;
    case 'memory':
      plan.items.forEach((w) => add(`${w}.`, `Two ${w}! A pair!`));
      break;
    case 'jigsaw':
      add(`You made the ${plan.picture}! Well done!`);
      break;
    case 'timer':
      plan.steps.forEach((s) => add(s.say));
      break;
    case 'draw':
      if (plan.glyph) add(`You drew ${plan.glyph}! Tap the green tick.`);
      break;
    default:
      break;
  }
  return [...new Set(out.filter((x) => x && x !== '.' && x !== '!'))];
}
