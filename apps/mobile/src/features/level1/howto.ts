import type { Level1Activity, Level1Day } from '@tinytrails/content';
import { fixLine } from './derive';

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

/** Fixed lines the game screens say (recorded once, see scripts/voice-lines.ts). */
export const GAME_LINES = [
  'Tap a picture first.',
  'Tap a paint pot first.',
  'Watch the ball!',
  'Which cup has the ball? Tap it!',
  'Beautiful! Tap the green tick.',
  'Keep drawing over the letter!',
  'Draw a little more!',
] as const;

const QUOTED = /["“]([^"”]+)["”]/g;
/** Phrases in quotes inside a card's text ("the voice says: *"Try again!"*"). */
export const quotedIn = (text: string | undefined): string[] =>
  text ? [...text.matchAll(QUOTED)].map((m) => (m[1] ?? '').trim()).filter(Boolean) : [];

const CHEER = /^(yes|right|well done|great|good|hooray|you did it|super|wow|brilliant)\b/i;

/** Lines from the card that celebrate a right answer ("Yes! Eyes and see go together!"). */
export const cheersOf = (a: Level1Activity): string[] =>
  a.quotes.map(fixLine).filter((q) => CHEER.test(q));

/** What the voice says after a right tap: the card's own cheer when it has one, else praise. */
export const rightLine = (a: Level1Activity, n: number): string => {
  const cheers = cheersOf(a);
  return cheers[n % Math.max(1, cheers.length)] ?? PRAISE[n % PRAISE.length] ?? 'Yes!';
};

/** What the voice says after a wrong tap: the card's own hint on the first round, else "Look again.". */
export const wrongLine = (a: Level1Activity, round: number): string =>
  (round === 0 ? quotedIn(a.wrongHint).map(fixLine)[0] : undefined) ?? LOOK_AGAIN;

/** The activities a child plays. Parent hand-over cards are left out of the app. */
export const playable = (day: Level1Day): Level1Activity[] =>
  day.activities.filter((a) => a.type !== 'parent' && a.component !== 'parent_card');
