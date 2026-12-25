/**
 * Builds stories/library.json from docs/TINY_TRAILS_STORIES_AND_RHYMES.md, then validates it.
 * Run: pnpm --filter @tinytrails/content story-library
 *
 * The words are taken from the document as written. The only things decided here are listed in
 * PLAN below: which lines play over which scene (the document gives scenes and text separately
 * for rhymes), scene notes for rhymes whose scenes are one paragraph, repeats the document asks
 * for ("repeat the verse for each animal", "continue down to one"), and lengths it leaves open.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { validateStoryLibrary, type StoryItem, type StoryScene } from '../src/storyLibrary';

const root = join(__dirname, '..');
const doc = readFileSync(join(root, '..', '..', 'docs', 'TINY_TRAILS_STORIES_AND_RHYMES.md'), 'utf8');

/** Lines per scene (1-based), and optional scene notes for one-paragraph scene lists. */
interface Plan {
  scenes: number[][];
  notes?: string[];
}
const HOLD = 3; // seconds for a scene with no words (an instrumental moment)

/**
 * Tempo and syllable stresses for the rhymes sung on a beat (tools/voice/rhyme_tune.py). The
 * words are the document's own; this only marks where the beats fall. Three rhymes are done as
 * samples first (polish round 6); the rest follow once a version is chosen.
 */
const RHYTHM: Record<string, { bpm: number; rhythm: string[] }> = {
  'rhyme-twinkle': {
    bpm: 88,
    rhythm: [
      'TWIN-kle TWIN-kle LIT-tle STAR',
      'HOW i WON-der WHAT you ARE',
      'UP a-BOVE the WORLD so HIGH',
      'LIKE a DIA-mond IN the SKY',
      'TWIN-kle TWIN-kle LIT-tle STAR',
      'HOW i WON-der WHAT you ARE',
    ],
  },
  'rhyme-baa-baa': {
    bpm: 96,
    rhythm: [
      'BAA BAA BLACK SHEEP, HAVE you AN-y WOOL?',
      'YES sir, YES sir, THREE bags FULL',
      'ONE for the MAS-ter, and ONE for the DAME',
      'AND one for the LIT-tle BOY who LIVES down the LANE',
    ],
  },
  'rhyme-sugar-secret': {
    bpm: 100,
    rhythm: [
      "LIT-tle PIP, LIT-tle PIP, WHAT'S that ON your NOSE?",
      'STICK-y STICK-y SUG-ar, FROM your HEAD to TOES',
      'DID you EAT the SUG-ar? TELL me, TELL me TRUE',
      "YES, i DID, i'm SOR-ry! THANK you, THAT'S BRAVE of YOU",
      'TELL-ing TRUTH is EA-sy, TELL-ing TRUTH is KIND',
      'a HAP-py HEART, a HAP-py SMILE, and PEACE in-SIDE your MIND',
    ],
  },
};

const PLAN: Record<string, Plan> = {
  'rhyme-twinkle': { scenes: [[1], [2], [3], [4], [5], [6]] },
  'rhyme-baa-baa': { scenes: [[1], [2], [3, 4], []] },
  'rhyme-humpty': { scenes: [[1], [2], [3], [4]] },
  'rhyme-jack-jill': { scenes: [[1], [2], [3], [4]] },
  'rhyme-hickory': { scenes: [[1], [2], [3], [4, 5]] },
  'rhyme-mary-lamb': { scenes: [[1, 2], [3], [4], []] },
  'rhyme-buckle-shoe': {
    scenes: [[1], [2], [3], [4], [5]],
    notes: [
      'The numbers 1 and 2 appear large; a child buckles a shoe.',
      'The numbers 3 and 4 appear large; a child knocks on a door.',
      'The numbers 5 and 6 appear large; a child picks up sticks.',
      'The numbers 7 and 8 appear large; a child lays the sticks straight.',
      'The numbers 9 and 10 appear large; a round, happy hen clucks.',
    ],
  },
  'rhyme-row-boat': { scenes: [[1, 2], [3], [4]] },
  'rhyme-pat-a-cake': { scenes: [[1], [2], [3], [4]] },
  'rhyme-hot-cross-buns': {
    scenes: [[1], [2, 3], [4, 5], [6, 7]],
    notes: [
      'A market stall with warm buns.',
      'A seller counts 1 and 2.',
      'The seller gives buns to children.',
      'The children share the buns.',
    ],
  },
  // Four verses (cow, duck, sheep, dog), as the document says; see expandOldMacDonald.
  'rhyme-old-macdonald': {
    scenes: [[1], [2, 3, 4, 5], [6, 7, 8, 9, 10], [11, 12, 13, 14, 15], [16, 17, 18, 19], [20]],
    notes: [
      'A farmer waves.',
      'Zoom in on the cow: moo.',
      'Zoom in on the duck: quack.',
      'Zoom in on the sheep: baa.',
      'Zoom in on the dog: woof.',
      'All four animals sing together.',
    ],
  },
  'rhyme-itsy-bitsy': {
    scenes: [[1], [2], [3], [4]],
    notes: [
      'A tiny smiling spider with big eyes (cute, not creepy) climbs a pipe.',
      'Rain slides it gently down.',
      'The sun comes out.',
      'It climbs again and cheers.',
    ],
  },
  'rhyme-little-piggy': {
    scenes: [[1], [2], [3], [4], [5]],
    notes: [
      'A big friendly foot; the first little pig (the big toe) goes to market.',
      'The second little pig (toe) stays home.',
      'The third little pig (toe) has its food.',
      'The fourth little pig (toe) has none.',
      'The fifth little pig runs home laughing, "Wee, wee, wee!"',
    ],
  },
  'rhyme-hey-diddle': {
    scenes: [[1], [2], [3], [4]],
    notes: [
      'A cat plays a fiddle.',
      'A cow leaps over a smiling moon.',
      'A puppy giggles.',
      'A plate and a spoon run off holding hands.',
    ],
  },
  'rhyme-bo-peep': {
    scenes: [[1], [2, 3], [4]],
    notes: [
      'A shepherd girl looks around for her sheep.',
      'Sheep peek from behind bushes (a game of find them).',
      'The sheep trot home wagging their tails.',
    ],
  },
  'rhyme-sugar-secret': {
    scenes: [[1], [2, 3], [4], [5], [6]],
    notes: [
      'Pip (the buddy) with sugar on its nose.',
      'Mama Bear points and asks.',
      'Pip looks down shyly, then says sorry.',
      'They hug.',
      'Hearts float up.',
    ],
  },
  'rhyme-share-with-me': {
    scenes: [[1], [2], [3, 4]],
    notes: [
      'Two buddies; one holds two apples.',
      'She gives one away.',
      'Both munch and smile.',
    ],
  },
  'rhyme-magic-words': {
    scenes: [[1], [2], [3, 4]],
    notes: [
      'A magic door opens on "please".',
      'Flowers bloom on "thank you".',
      'A sad bunny smiles on "sorry".',
    ],
  },
  'rhyme-brush-teeth': {
    scenes: [[1, 2], [3], [4]],
    notes: [
      'The buddy brushes in front of a mirror.',
      'Tiny cartoon "sugar bugs" (cute, not gross) wave bye-bye.',
      'The teeth sparkle.',
    ],
  },
  'rhyme-tidy-up': {
    scenes: [[1, 2], [3, 4]],
    notes: ['Toys hop into a basket one by one.', 'The room smiles, with a face on the window.'],
  },
  'rhyme-thank-you-food': {
    scenes: [[1], [2], [3], [4]],
    notes: [
      'The sun over wheat fields.',
      'Rain clouds.',
      'A farmer waving.',
      'A family meal with roti and rice.',
    ],
  },
  'rhyme-i-can-be-brave': {
    scenes: [[1], [2], [3], [4]],
    notes: [
      'A cosy dark room with a nightlight.',
      'The buddy takes a big balloon breath and stands tall.',
      'The buddy hugs a teddy and counts.',
      'The stars smile.',
    ],
  },
  // Five verses down to one, then the ending, as the document says; see expandFireflies.
  'rhyme-five-fireflies': {
    scenes: [[1, 2], [3, 4], [5, 6], [7, 8], [9, 10], [11, 12]],
    notes: [
      'Five glowing fireflies over a pond; one waves and flies to a cosy leaf bed.',
      'Four fireflies; one waves and flies to a cosy leaf bed.',
      'Three fireflies; one waves and flies to a cosy leaf bed.',
      'Two fireflies; one waves and flies to a cosy leaf bed.',
      'One firefly waves and flies to a cosy leaf bed.',
      'The forest is calm and starry.',
    ],
  },
};

/** The document gives no length for most stories: Part C says 90 to 120 s. */
const STORY_SECONDS = { retold: 100, original: 90 } as const;

/** Questions the document writes without "(a / b)" choices, or with choices that need tidying. */
const QUESTION_FIX: Record<string, Partial<StoryItem['question']>> = {
  'rhyme-jack-jill': { choices: ['up', 'down'] },
  'rhyme-hickory': { choices: ['up', 'down'] },
  // "(tap 2 / tap 1) → 2": the choices are the numbers.
  'rhyme-hot-cross-buns': { choices: ['2', '1'] },
};

function expandOldMacDonald(lines: string[]): string[] {
  const animals: [string, string][] = [
    ['cow', 'moo'],
    ['duck', 'quack'],
    ['sheep', 'baa'],
    ['dog', 'woof'],
  ];
  // The whole five-line verse once per animal, as the rhyme is traditionally sung.
  return animals.flatMap(([animal, sound]) =>
    lines.map((l) => l.replace(/\bcow\b/g, animal).replace(/moo/g, sound)),
  );
}

function expandFireflies(lines: string[]): string[] {
  // Document: 5 → "One flew home ...", "Four little fireflies… (continue down to one)", then the end.
  const [five, flew, , ...end] = lines;
  const out: string[] = [];
  for (const n of ['Five', 'Four', 'Three', 'Two', 'One']) {
    out.push(n === 'One' ? 'One little firefly, glowing in the night,' : five!.replace('Five', n));
    out.push(flew!);
  }
  return [...out, ...end];
}

// ------------------------------------------------------------------- parsing the document
const sections = doc.split(/^### /m).slice(1);
const items: StoryItem[] = [];

for (const sec of sections) {
  const body = sec.split(/^# Part /m)[0]!; // stop at the next Part heading
  const heading = body.split('\n')[0]!.trim(); // "A1. Twinkle, Twinkle, Little Star"
  const m = /^([ABCD])(\d+)\.\s+(.*)$/.exec(heading);
  if (!m) continue;
  const part = m[1] as 'A' | 'B' | 'C' | 'D';
  const headParen = /\(([^)]*)\)\s*$/.exec(m[3]!)?.[1];
  const title = m[3]!.replace(/\s*\([^)]*\)\s*$/, '').trim();
  const field = (name: string) => new RegExp(`\\*\\*${name}:\\*\\*\\s*([^·\\n]+)`).exec(body)?.[1]?.trim();
  const itemId = /\*\*ID:\*\*\s*`([^`]+)`/.exec(body)?.[1];
  if (!itemId) throw new Error(`${heading}: no ID`);
  const kind = part === 'A' || part === 'B' ? 'rhyme' : 'story';
  const source = part === 'A' ? 'traditional' : part === 'C' ? 'retold' : 'original';
  const value = field('Value') ?? headParen?.split(';')[0]?.trim();
  if (!value) throw new Error(`${itemId}: no value`);
  const lengthText = field('Length');
  const tuneText = field('Tune');
  const targetSeconds = lengthText
    ? Number(/(\d+)/.exec(lengthText)![1])
    : STORY_SECONDS[source as 'retold' | 'original'];

  // Text: the "> " lines (rhymes). Scenes: numbered "1. ..." lines, or one paragraph.
  let lines = body
    .split('\n')
    .filter((l) => /^\s*>\s/.test(l))
    .map((l) => l.replace(/^\s*>\s*/, '').trim());
  const sceneBlock = /\*\*Scenes[^*]*:\*\*([\s\S]*?)(?=\n- \*\*|\n*$)/.exec(body)?.[1] ?? '';
  const numbered = sceneBlock
    .split('\n')
    .map((l) => /^\s*\d+\.\s+(.*)$/.exec(l)?.[1]?.trim())
    .filter((l): l is string => !!l);

  let scenes: StoryScene[];
  if (kind === 'story') {
    // Each scene: "quoted words" then an optional note. The words are what the voice reads.
    lines = [];
    scenes = numbered.map((s, k) => {
      const q = /^"([^"]+)"\s*(.*)$/.exec(s);
      if (!q) throw new Error(`${itemId}: scene ${k + 1} has no quoted words`);
      lines.push(q[1]!.trim());
      return { n: k + 1, description: q[2]!.trim() || q[1]!.trim(), lines: [k + 1] };
    });
  } else {
    if (itemId === 'rhyme-old-macdonald') lines = expandOldMacDonald(lines);
    if (itemId === 'rhyme-five-fireflies') lines = expandFireflies(lines);
    const plan = PLAN[itemId];
    if (!plan) throw new Error(`${itemId}: no scene plan`);
    const notes = plan.notes ?? numbered;
    if (notes.length !== plan.scenes.length)
      throw new Error(`${itemId}: ${notes.length} scene notes but ${plan.scenes.length} planned scenes`);
    scenes = plan.scenes.map((ls, k) => ({
      n: k + 1,
      description: notes[k]!,
      lines: ls,
      ...(ls.length === 0 ? { holdSeconds: HOLD } : {}),
    }));
  }

  // Ask: "Question?" (a / b) → answer.
  const ask = /\*\*Ask:\*\*\s*"([^"]+)"\s*(?:\(([^)]*)\))?\s*→\s*(.+?)\.?\s*$/m.exec(body);
  if (!ask) throw new Error(`${itemId}: no question`);
  const question = {
    prompt: ask[1]!.trim(),
    choices: (ask[2] ?? '').split('/').map((c) => c.trim()).filter(Boolean),
    answer: ask[3]!.trim(),
    ...QUESTION_FIX[itemId],
  };

  const actions = /\*\*Do it together:\*\*\s*(.+)$/m.exec(body)?.[1]?.trim() ?? null;
  const parentNote = /\*\*For parents:\*\*\s*(.+)$/m.exec(body)?.[1]?.trim();
  if (!parentNote) throw new Error(`${itemId}: no parent line`);

  const item: StoryItem = {
    id: itemId,
    kind,
    source,
    title,
    value,
    targetSeconds,
    ...(kind === 'rhyme'
      ? { tune: part === 'B' ? 'new' : /chant/i.test(tuneText ?? '') ? 'chanted' : 'traditional' }
      : {}),
    ...(RHYTHM[itemId] ?? {}),
    lines,
    scenes,
    actions,
    question,
    parentNote,
  };
  // This Little Piggy: families can choose "a yummy treat" in place of "roast beef".
  if (itemId === 'rhyme-little-piggy') {
    const at = lines.findIndex((l) => l.includes('roast beef'));
    item.lineOptions = [
      {
        id: 'yummy-treat',
        label: 'Say "had a yummy treat" in place of "had roast beef"',
        line: at + 1,
        text: lines[at]!.replace('roast beef', 'a yummy treat'),
      },
    ];
  }
  items.push(item);
}

const library = { version: 1 as const, items };
const problems = validateStoryLibrary(library);
if (problems.length) {
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
writeFileSync(join(root, 'stories', 'library.json'), `${JSON.stringify(library, null, 2)}\n`);
const count = (k: string, s?: string) => items.filter((i) => i.kind === k && (!s || i.source === s)).length;
console.log(
  `stories/library.json: ${items.length} items (${count('rhyme', 'traditional')} traditional rhymes, ${count('rhyme', 'original')} new rhymes, ${count('story', 'retold')} retold fables, ${count('story', 'original')} new stories), 0 problems`,
);
