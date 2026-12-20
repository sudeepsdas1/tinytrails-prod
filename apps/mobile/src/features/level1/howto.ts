import type { Level1Activity, Level1Day } from '@tinytrails/content';
import type { Plan } from './derive';

/**
 * The words around an activity: the "how to play" line under the question, praise after a right
 * tap and the gentle line after a wrong one. Every line here is recorded in the af_heart voice
 * (scripts/voice-lines.ts collects them), so keep them short, fixed sentences.
 */

export const PRAISE = ['Yes!', 'Great job!', 'Well done!', 'You did it!', 'Super!'] as const;
export const LOOK_AGAIN = 'Look again.';
export const ALL_DONE = 'Hooray! You finished today!';
export const NEW_FRIEND = 'Look! A new friend is here!';
export const LETS_GO = "Let's walk together!";
export const TOFFEE_LINE = 'Here is your toffee!';

export const NUMBER_WORDS = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
  'twenty',
] as const;

export const HOW_TO = {
  letter: 'Tap the right letter.',
  sizes: 'Tap the right one.',
  pick: 'Tap a picture.',
  listen: 'Listen, then tap a picture.',
  reveal: 'Tap the picture to hear about it.',
  count: 'Tap each one and count with me.',
  speak: 'Say it out loud. I am listening.',
  watch: 'Watch and listen. Then tap the green tick.',
  trace: 'Tap the big letter.',
  traceShape: 'Tap the big shape.',
  colour: 'Tap a colour.',
  pop: 'Pop the right bubble.',
  collect: 'Tap them one by one.',
  each: 'Tap each picture.',
  cups: 'Tap a cup to look inside.',
  order: 'Tap them in order.',
  move: 'Do the move with me, then tap the picture.',
  pieces: 'Tap every piece.',
} as const;

/** The "how to play" line for an activity, shown under the question and read after it. */
export function howToFor(a: Level1Activity, plan: Plan): string {
  if (plan.mode === 'count') return HOW_TO.count;
  if (plan.mode === 'speak') return HOW_TO.speak;
  if (plan.mode === 'watch' || plan.mode === 'parent') return HOW_TO.watch;
  const kind = typeof a.params['kind'] === 'string' ? (a.params['kind'] as string) : '';
  switch (a.component) {
    case 'choice':
      return kind === 'letters' ? HOW_TO.letter : kind === 'sizes' ? HOW_TO.sizes : HOW_TO.pick;
    case 'audio_choice':
      return HOW_TO.listen;
    case 'tap_reveal':
      return HOW_TO.reveal;
    case 'trace':
      return /^[A-Za-z0-9]$/.test(String(a.params['glyph'] ?? '')) ? HOW_TO.trace : HOW_TO.traceShape;
    case 'paint':
      return HOW_TO.colour;
    case 'bubble_pop':
      return HOW_TO.pop;
    case 'drag_build':
      return HOW_TO.collect;
    case 'peekaboo_cups':
      return HOW_TO.cups;
    case 'sequence':
      return HOW_TO.order;
    case 'move_timer':
      return HOW_TO.move;
    case 'jigsaw':
      return HOW_TO.pieces;
    default:
      return HOW_TO.each;
  }
}

const QUOTED = /["“]([^"”]+)["”]/g;
/** Phrases in quotes inside a card's text ("the voice says: *"Try again!"*"). */
export const quotedIn = (text: string | undefined): string[] =>
  text ? [...text.matchAll(QUOTED)].map((m) => (m[1] ?? '').trim()).filter(Boolean) : [];

const CHEER = /^(yes|right|well done|great|good|hooray|you did it|super|wow|brilliant)\b/i;

/** Lines from the card that celebrate a right answer ("Yes! Eyes and see go together!"). */
export const cheersOf = (a: Level1Activity): string[] => a.quotes.filter((q) => CHEER.test(q));

/** What the voice says after a right tap: the card's own cheer when it has one, else praise. */
export const rightLine = (a: Level1Activity, n: number): string => {
  const cheers = cheersOf(a);
  return cheers[n % Math.max(1, cheers.length)] ?? PRAISE[n % PRAISE.length] ?? 'Yes!';
};

/** What the voice says after a wrong tap: the card's own hint on the first round, else "Look again.". */
export const wrongLine = (a: Level1Activity, round: number): string =>
  (round === 0 ? quotedIn(a.wrongHint)[0] : undefined) ?? LOOK_AGAIN;

/** The activities a child plays. Parent hand-over cards are left out of the app. */
export const playable = (day: Level1Day): Level1Activity[] =>
  day.activities.filter((a) => a.type !== 'parent' && a.component !== 'parent_card');
