import { z } from 'zod';

/**
 * The Stories and Rhymes library: animated videos with an end question. The words come from
 * docs/TINY_TRAILS_STORIES_AND_RHYMES.md and are compiled to stories/library.json by
 * `pnpm --filter @tinytrails/content story-library`. The traditional rhymes (source
 * "traditional") are public domain and must stay word for word.
 */

const id = z.string().regex(/^(rhyme|story)-[a-z0-9-]+$/);

export const StoryScene = z.object({
  /** 1, 2, 3 ... in playing order. */
  n: z.number().int().min(1),
  /** What the animation shows (for the video pipeline, never shown to the child). */
  description: z.string().min(1),
  /** The lines (1-based, into `lines`) spoken or sung over this scene, in order. */
  lines: z.array(z.number().int().min(1)),
  /** A scene with no words (an instrumental moment) needs a length in seconds. */
  holdSeconds: z.number().positive().optional(),
});

export const StoryQuestion = z.object({
  prompt: z.string().min(1),
  /** In the order written; the app shuffles them on screen. */
  choices: z.array(z.string().min(1)).min(2),
  answer: z.string().min(1),
});

/** A family setting that swaps one line (for example "a yummy treat" in This Little Piggy). */
export const StoryLineOption = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  label: z.string().min(1),
  line: z.number().int().min(1),
  text: z.string().min(1),
});

export const StoryItem = z.object({
  id,
  kind: z.enum(['rhyme', 'story']),
  source: z.enum(['traditional', 'original', 'retold']),
  title: z.string().min(1),
  value: z.string().min(1),
  targetSeconds: z.number().int().min(20).max(180),
  /** Rhymes only: sung to the traditional tune, chanted, or a newly composed tune. */
  tune: z.enum(['traditional', 'chanted', 'new']).optional(),
  /** Rhymes only: the tempo in beats a minute (the calmer of the two versions). */
  bpm: z.number().int().min(50).max(160).optional(),
  /**
   * Rhymes only: each line split into syllables with the stressed ones in capitals, for example
   * "TWIN-kle TWIN-kle LIT-tle STAR" (hyphens join the syllables of one word). The voice is
   * placed so each syllable lands on its note (tools/voice/rhyme_tune.py).
   */
  rhythm: z.array(z.string().min(1)).optional(),
  lines: z.array(z.string().min(1)).min(1),
  scenes: z.array(StoryScene).min(1),
  /** "Do it together": what the child copies. Rhymes have this; stories do not. */
  actions: z.string().min(1).nullable(),
  question: StoryQuestion,
  parentNote: z.string().min(1),
  lineOptions: z.array(StoryLineOption).optional(),
  /** Filled by the upload step (Step 3). */
  videoUrl: z.string().url().optional(),
  thumbUrl: z.string().url().optional(),
  durationSeconds: z.number().positive().optional(),
  bytes: z.number().int().positive().optional(),
});

export const StoryLibrary = z.object({
  version: z.literal(1),
  items: z.array(StoryItem).min(1),
});

export type StoryItem = z.infer<typeof StoryItem>;
export type StoryScene = z.infer<typeof StoryScene>;
export type StoryLibrary = z.infer<typeof StoryLibrary>;

/**
 * Checks the library: the shape, unique ids, the answer among the choices, and every line in
 * exactly one scene, in order. Returns a list of problems (empty when all is well).
 */
export function validateStoryLibrary(raw: unknown): string[] {
  const parsed = StoryLibrary.safeParse(raw);
  if (!parsed.success)
    return parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`);
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const item of parsed.data.items) {
    const at = (m: string) => problems.push(`${item.id}: ${m}`);
    if (seen.has(item.id)) at('duplicate id');
    seen.add(item.id);
    if (item.kind !== (item.id.startsWith('rhyme-') ? 'rhyme' : 'story'))
      at('id prefix does not match kind');
    if (item.kind === 'rhyme' && !item.tune) at('a rhyme needs a tune');
    const { prompt, choices, answer } = item.question;
    if (!choices.includes(answer)) at(`answer "${answer}" is not one of the choices`);
    if (new Set(choices).size !== choices.length) at('choices repeat');
    if (!prompt.trim()) at('empty question');
    // Every line in exactly one scene, and scenes play the lines in order.
    const owner = new Map<number, number>();
    let last = 0;
    item.scenes.forEach((s, k) => {
      if (s.n !== k + 1) at(`scene ${k + 1} is numbered ${s.n}`);
      if (s.lines.length === 0 && !s.holdSeconds) at(`scene ${s.n} has no words and no holdSeconds`);
      for (const l of s.lines) {
        if (l < 1 || l > item.lines.length) at(`scene ${s.n} points at missing line ${l}`);
        if (owner.has(l)) at(`line ${l} is in scenes ${owner.get(l)} and ${s.n}`);
        owner.set(l, s.n);
        if (l !== last + 1) at(`scene ${s.n}: line ${l} is out of order`);
        last = l;
      }
    });
    item.lines.forEach((_, k) => {
      if (!owner.has(k + 1)) at(`line ${k + 1} is not in any scene`);
    });
    if (item.rhythm) {
      if (item.kind !== 'rhyme') at('only rhymes have a rhythm');
      if (!item.bpm) at('a rhythm needs a bpm');
      if (item.rhythm.length !== item.lines.length) at('the rhythm needs one entry per line');
      // The rhythm must spell the line's own words, nothing added or left out.
      const letters = (s: string) => s.toLowerCase().replace(/[^a-z]/g, '');
      item.rhythm.forEach((r, k) => {
        const line = item.lines[k];
        if (line !== undefined && letters(r) !== letters(line)) at(`rhythm line ${k + 1} does not match the words`);
        // Word for word too, so each word on screen lights up on its own beat.
        const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
        if (line !== undefined && words(r) !== words(line)) at(`rhythm line ${k + 1} has a different number of words`);
      });
    }
    for (const o of item.lineOptions ?? [])
      if (o.line > item.lines.length) at(`option ${o.id} points at missing line ${o.line}`);
  }
  return problems;
}

// The compiled library (checked by validateStoryLibrary in the content tests).
const library = require('../stories/library.json') as StoryLibrary;

/** Every rhyme and story, in the order written. */
export const storyItems: readonly StoryItem[] = library.items;

/** One rhyme or story by id, or null. */
export function getStoryItem(id: string): StoryItem | null {
  return library.items.find((i) => i.id === id) ?? null;
}
