import type { Level1Activity, Level1Component } from './schema';

type Params = Record<string, unknown>;
type Card = Pick<
  Level1Activity,
  'title' | 'what' | 'steps' | 'voice' | 'wrongHint' | 'quotes' | 'component' | 'type' | 'topic'
>;

const WORDS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
};
const toNumber = (s: string | undefined): number | undefined =>
  s === undefined ? undefined : /^\d+$/.test(s) ? Number(s) : WORDS[s.toLowerCase()];

const bolds = (s: string): string[] => [...s.matchAll(/\*\*([^*]+)\*\*/g)].map((m) => (m[1] ?? '').trim());

/** "a cat, an egg and the sun" -> ["cat", "egg", "sun"] */
export const listOf = (s: string): string[] =>
  s
    .split(/,\s*|\s+and\s+|\s+or\s+/)
    .map((x) => x.replace(/^(?:a|an|the|some)\s+/i, '').replace(/\.+$/, '').replace(/\*\*/g, '').trim())
    .filter(Boolean);

const clean = (s: string) => s.replace(/\*\*/g, '');
const first = (re: RegExp, s: string) => re.exec(s)?.slice(1);
const defined = (o: Params): Params =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));

function rounds(steps: string): number | undefined {
  return toNumber(/(?:Play|Do it|Do) (\w+) (?:short |more )?(?:rounds?|times)/i.exec(steps)?.[1]);
}

type Extractor = (c: Card, steps: string, what: string) => Params;

const tapReveal: Extractor = (c, steps, what) => {
  const taps = toNumber(/(?:After|ends after) (\w+) taps/i.exec(steps)?.[1]);
  const pictures = toNumber(/(\w+) pictures in total/i.exec(steps)?.[1]);
  let m = /^A big,? (?:colourful )?\*\*(.+?)\*\* pops (?:onto the screen|up)/.exec(what);
  if (m?.[1]) {
    const subject = m[1];
    const kind = /^\d+$/.test(subject) ? 'number' : /^[A-Za-z]$/.test(subject) ? 'letter' : 'word';
    const small = /small \*\*(.+?)\*\* hops in/.exec(what)?.[1];
    const objects = /with (\d+) (\w+) below it/.exec(what);
    return defined({
      kind, subject, companion: small, taps,
      objects: objects ? { count: Number(objects[1]), name: objects[2] } : undefined,
      detail: kind === 'number' && !objects ? clean(what) : undefined,
    });
  }
  m = /^A big picture of an? \*\*(.+?)\*\* fills the screen, with the letter (\w) in the corner/.exec(what);
  if (m) return defined({ kind: 'picture', subject: m[1], letter: m[2], taps });
  m = /^(\w+) (\w+) things appear: (.+)\.$/.exec(what);
  if (m) return defined({ kind: 'colour', colour: m[2], items: listOf(m[3] ?? ''), taps });
  m = /^A big (\w+) in the middle, with (.+?) below\.?/.exec(what);
  if (m) return defined({ kind: 'shape', subject: m[1], items: listOf(m[2] ?? ''), taps });
  m = /^Big, clear pictures of (.+?), one at a time/.exec(what);
  if (m) return defined({ kind: 'pictures', items: listOf(m[1] ?? ''), count: pictures, taps });
  const b = bolds(what);
  if (b.length) return defined({ kind: 'highlights', items: b, count: pictures, taps });
  return defined({ detail: clean(what), count: pictures, taps });
};

const choice: Extractor = (c, steps, what) => {
  const r = rounds(steps);
  const letters = /^Big letter cards appear: (.+?)\. The child finds/.exec(what);
  if (letters) {
    const targets = /^Find the letter (.+)$/.exec(c.title)?.[1];
    return defined({ kind: 'letters', choices: bolds(letters[1] ?? ''), targets: targets ? listOf(targets) : undefined, rounds: r });
  }
  let m = /^Two glasses of (\w+): one (\w+), one (\w+)\./.exec(what);
  if (m) return defined({ kind: 'opposites', subject: m[1], choices: [m[2], m[3]], rounds: r });
  m = /taps (.+?)\.$/.exec(what);
  if (/face appears/.test(what) && m) return defined({ kind: 'feelings', choices: listOf(m[1] ?? ''), rounds: r });
  m = /^A friend gives a toy\. The child taps '(.+?)'/.exec(what);
  if (m) return defined({ kind: 'manners', choices: [m[1]], rounds: r });
  m = /^A simple scene with (.+?) and two things of other shapes/.exec(what);
  if (m) return defined({ kind: 'shape-in-scene', items: listOf(m[1] ?? ''), rounds: r });
  m = /^Two (\w+) \((.+?)\)\./.exec(what);
  if (m) return defined({ kind: 'sizes', subject: m[1], detail: m[2], choices: /(?:BIG|TALL)/.test(steps) ? ['big', 'small'] : undefined, rounds: r });
  const goes = /^What goes with the (.+)\?$/.exec(c.title)?.[1];
  if (goes) {
    const right = /one of them is ([\w ]+?)\./.exec(steps)?.[1];
    return defined({ kind: 'goes-with', subject: goes, choices: right ? [right] : undefined, answer: right, rounds: r });
  }
  const pair = /^(\w+) or (\w+)\?$/.exec(c.title);
  if (pair) {
    const subject = /^(?:Two )?([\w -]+?)(?: \(| and |\.)/.exec(what)?.[1];
    return defined({ kind: 'opposites', choices: [pair[1], pair[2]], subject, rounds: r });
  }
  if (/^Hot, don't touch/.test(c.title)) return defined({ kind: 'safety-scene', detail: clean(what), choices: ['safe things'], rounds: r });
  const b = bolds(what);
  if (b.length) return defined({ kind: 'highlights', choices: b, rounds: r });
  return defined({ detail: clean(what), rounds: r });
};

const dragMatch: Extractor = (c, steps, what) => {
  const r = rounds(steps);
  let m = /^A (.+?) and a (.+?)\. The child moves the (.+?) where the voice says\.(.*)$/.exec(what);
  if (m) {
    const words = [...new Set([...steps.matchAll(/\b(IN|OUT|ON|UNDER|UP|DOWN|NEXT TO|BEHIND|LEFT|RIGHT|OVER|INSIDE)\b/g)].map((x) => (x[1] ?? '').toLowerCase()))];
    return defined({ kind: 'position', place: m[1], mover: m[3], words, rounds: r, leftHint: /LEFT side/.test(what) ? true : undefined });
  }
  m = /^A toy box with holes: (.+?)\. The matching shape pieces wait on top/.exec(what);
  if (m) return defined({ kind: 'shape-holes', shapes: listOf(m[1] ?? ''), rounds: r });
  m = /^Pictures on the left \((.+?)\) and their partners on the right/.exec(what);
  if (m) return defined({ kind: 'pairs', items: listOf(m[1] ?? ''), rounds: r });
  m = /^\w+ dark shadows at the top\. Coloured pictures of (.+?) at the bottom/.exec(what);
  if (m) return defined({ kind: 'shadows', items: listOf(m[1] ?? ''), rounds: r });
  m = /^An? \*\*(.+?)\*\* card on top\. (\d+) cards below/.exec(what);
  if (m) return defined({ kind: 'same-picture', subject: m[1], cards: Number(m[2]), rounds: r });
  m = /^Big letters at the top, small letters at the bottom\. The child drags small (\w) to big (\w)/.exec(what);
  if (m) return defined({ kind: 'letter-case', letter: m[2], pairs: [[m[1], m[2]]], rounds: r });
  return defined({ detail: clean(what), rounds: r });
};

const trace: Extractor = (c, steps, what) => {
  const glyph = bolds(what)[0];
  return defined({ glyph, repeats: toNumber(/Do it (\w+) times/i.exec(steps)?.[1]) });
};

const countTap: Extractor = (c, steps, what) => {
  const row = /^(\d+) (.+?) sits? in a neat row/.exec(what);
  const scatter = /^(\d+) small (.+?) pictures scattered/.exec(what);
  const answers = toNumber(/with (\w+) answer cards/.exec(steps)?.[1]);
  const m = row ?? scatter;
  const rows = /^Two rows of (\w+): the top row has (\d+), the bottom row has (\d+)/.exec(what);
  if (rows) return defined({ object: rows[1], total: Number(rows[2]) + Number(rows[3]), layout: 'two-rows', rows: [Number(rows[2]), Number(rows[3])], answers });
  if (!m) return defined({ detail: clean(what), answers });
  return defined({ object: m[2], total: Number(m[1]), layout: row ? 'row' : 'scattered', answers });
};

const paint: Extractor = (c, steps, what) => {
  const withPots = /^A black-and-white (?:\*\*(.+?)\*\*|(.+?)) and (\d+) paint pots on top: (.+?)\.$/.exec(what);
  const plain = /^A black-and-white (.+?) with large areas, and paint pots on top/.exec(what);
  const answer = /If it's (\w+):/.exec(steps)?.[1];
  if (withPots) return defined({ picture: withPots[1] ?? withPots[2], colours: listOf(withPots[4] ?? ''), answerColour: answer });
  if (plain) return defined({ picture: plain[1], colours: undefined, areas: true, answerColour: answer });
  return defined({ detail: clean(what), answerColour: answer });
};

const dragSort: Extractor = (c, steps, what) => {
  let m = /^Two baskets with picture signs: '(.+?)' and '(.+?)'\. Pictures to sort: (.+?)\./.exec(what);
  if (m) return defined({ kind: 'categories', baskets: [m[1], m[2]], items: listOf(m[3] ?? '') });
  m = /^(\w+) coloured baskets at the bottom \((.+?)\)\. Balls of those colours/.exec(what);
  if (m) return defined({ kind: 'colours', baskets: listOf(m[2] ?? '') });
  return defined({ detail: clean(what) });
};

const voiceAnswer: Extractor = (c, steps, what) => {
  const m = /^The letter (\w) and a picture of an? (.+?)\./.exec(what);
  const extra = toNumber(/Repeat with (\w+) more/.exec(steps)?.[1]);
  const wait = toNumber(/waits (\w+) seconds/.exec(steps)?.[1]);
  if (m) return defined({ kind: 'letter-word', letter: m[1], word: m[2], extraWords: extra, waitSeconds: wait });
  return defined({ detail: clean(what), extraWords: extra, waitSeconds: wait });
};

const audioChoice: Extractor = (c, steps, what) => {
  const r = rounds(steps);
  let m = /^Two pictures: an? \*\*(.+?)\*\* and an? \*\*(.+?)\*\*\. Which one starts with the (\w+) sound/.exec(what);
  if (m) return defined({ kind: 'first-sound', sound: m[3]?.toLowerCase(), choices: [m[1], m[2]], rounds: r });
  m = /^Two pictures: an? (.+?) and an? (.+?)\. A sound plays/.exec(what);
  if (m) return defined({ kind: 'animal-sound', choices: [m[1], m[2]], sound: /plays the sound: \*?"(.+?)"/.exec(steps)?.[1], rounds: r });
  m = /^Two pictures: an? \*\*(.+?)\*\* and an? \*\*(.+?)\*\*\. (.+)$/.exec(what);
  if (m) return defined({ kind: 'special-sound', choices: [m[1], m[2]], detail: clean(m[3] ?? ''), rounds: r });
  return defined({ detail: clean(what), rounds: r });
};

const peekaboo: Extractor = (c, steps, what) => {
  const cups = /(\d+) cups/.exec(what);
  if (cups) return defined({ kind: 'cups', cups: Number(cups[1]), laterCups: /3 cups later/.test(what) ? 3 : undefined, rounds: rounds(steps) });
  const m = /^Part of an? (.+?) peeks out from behind/.exec(what);
  if (m) return defined({ kind: 'peek', subject: m[1], rounds: rounds(steps) });
  return defined({ detail: clean(what) });
};

const dragBuild: Extractor = (c, steps, what) => {
  const m = /^A hungry (\w+) with its mouth open\. (\d+) (\w+) lie on the grass\. The \w+ wants exactly (\d+)\./.exec(what);
  if (m) return defined({ animal: m[1], total: Number(m[2]), food: m[3], target: Number(m[4]) });
  return defined({ detail: clean(what) });
};

const sequence: Extractor = (c, steps, what) => {
  const m = /^Put (?:\d+ )?pictures in order: (.+?)\.$/.exec(what);
  if (m) return defined({ kind: 'order', steps: listOf(m[1] ?? '') });
  const cups = /^(\d+) cups of different sizes/.exec(what);
  if (cups) return defined({ kind: 'stack', count: Number(cups[1]) });
  return defined({ detail: clean(what) });
};

const moveTimer: Extractor = (c, steps, what) => {
  const m = /^(.+?)\. (\d+) moves, (\d+) seconds each/.exec(what);
  if (m) return defined({ kind: 'moves', moves: (m[1] ?? '').split(/,\s*/).map((x) => x.replace(/\.$/, '')), count: Number(m[2]), seconds: Number(m[3]) });
  if (/^Music plays and the child dances/.test(what)) return { kind: 'freeze-dance' };
  if (/^The voice gives 2-step instructions/.test(what)) return { kind: 'two-step', example: first(/'(.+?)'/, what)?.[0] };
  return defined({ detail: clean(what) });
};

const memoryPairs: Extractor = (c, steps, what) => {
  const m = /^(\d+) cards \((\d+) pairs of (.+?)\), (?:face up|shown for (\d+) seconds, then turned face down)/.exec(what);
  if (m) return defined({ cards: Number(m[1]), pairs: Number(m[2]), items: listOf(m[3] ?? ''), previewSeconds: m[4] ? Number(m[4]) : undefined, faceUp: m[4] ? false : true });
  return defined({ detail: clean(what) });
};

const jigsaw: Extractor = (c) => defined({ pieces: toNumber(/(\d+) pieces/.exec(c.title)?.[1]) });

const bubblePop: Extractor = (c, steps, what) => {
  const m = /^(\w+) and (\w+) balloons float up slowly\. The child pops only the (\w+) ones/.exec(what);
  const pops = toNumber(/Pop (\w+) to finish/.exec(steps)?.[1]);
  if (m) return defined({ colour: m[3]?.toLowerCase(), distractor: (m[1]?.toLowerCase() === m[3]?.toLowerCase() ? m[2] : m[1])?.toLowerCase(), pops });
  return defined({ detail: clean(what), pops });
};

const brainGame: Extractor = (c, steps, what) => {
  const shown = toNumber(/^(\d+) toys are shown/.exec(what)?.[1]);
  return defined({ game: c.title.toLowerCase().includes('missing') ? 'whats-missing' : undefined, shown });
};

const story: Extractor = (c, steps, what) => {
  const m = /^A (\d+) to (\d+) page story/.exec(what);
  return defined({ pagesMin: m ? Number(m[1]) : undefined, pagesMax: m ? Number(m[2]) : undefined, question: first(/asks '(.+?)'/, what)?.[0] });
};

const parentCard: Extractor = (c, steps, what) => {
  const boxes = toNumber(/Tap the (\w+) boxes/.exec(steps)?.[1]);
  return defined({ offScreen: /off-screen/.test(what), boxes });
};

const none: Extractor = () => ({});

const EXTRACTORS: Record<Level1Component, Extractor> = {
  audio_choice: audioChoice,
  brain_game: brainGame,
  bubble_pop: bubblePop,
  choice,
  count_tap: countTap,
  drag_build: dragBuild,
  drag_match: dragMatch,
  drag_sort: dragSort,
  fine_motor_game: none,
  free_draw: none,
  instrument: none,
  instrument_beats: none,
  jigsaw,
  memory_pairs: memoryPairs,
  move_timer: moveTimer,
  paint,
  parent_card: parentCard,
  peekaboo_cups: peekaboo,
  pretend_scene: none,
  sequence,
  song_player: none,
  story,
  tap_reveal: tapReveal,
  trace,
  voice_answer: voiceAnswer,
};

/** Values a screen needs. Each inner list means "at least one of these". Missing ones go in the report. */
export const REQUIRED: Record<Level1Component, string[][]> = {
  audio_choice: [['choices']],
  brain_game: [['game']],
  bubble_pop: [['colour'], ['distractor'], ['pops']],
  choice: [['choices', 'items', 'detail']],
  count_tap: [['object'], ['total']],
  drag_build: [['animal'], ['target'], ['total']],
  drag_match: [['kind'], ['place', 'shapes', 'items', 'subject', 'pairs']],
  drag_sort: [['baskets']],
  fine_motor_game: [],
  free_draw: [],
  instrument: [],
  instrument_beats: [],
  jigsaw: [['pieces']],
  memory_pairs: [['pairs'], ['items']],
  move_timer: [['kind']],
  paint: [['picture']],
  parent_card: [],
  peekaboo_cups: [['kind']],
  pretend_scene: [],
  sequence: [['steps', 'count']],
  song_player: [],
  story: [['pagesMin']],
  tap_reveal: [['subject', 'items']],
  trace: [['glyph']],
  voice_answer: [['word', 'detail']],
};

export function extractParams(card: Card): Params {
  const steps = card.steps.join(' ');
  return EXTRACTORS[card.component](card, steps, card.what);
}

/** Names of required values that the text did not give. */
export function missingParams(component: Level1Component, params: Params): string[] {
  return REQUIRED[component]
    .filter((anyOf) => !anyOf.some((k) => params[k] !== undefined))
    .map((anyOf) => anyOf.join(' or '));
}
