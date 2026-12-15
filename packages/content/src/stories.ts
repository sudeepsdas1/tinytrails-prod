import type { LevelNumber } from './schema';

// Story text lives in stories/*.txt and is compiled to stories/stories.json by
// `pnpm --filter @tinytrails/content stories`, which also checks every story against the curriculum.
const stories = require('../stories/stories.json') as Record<string, Record<string, string[]>>;

/** The pages of a story (one string per page, last one is the question), or null if none is written. */
export function getStory(level: LevelNumber, storyId: string): string[] | null {
  return stories[String(level)]?.[storyId] ?? null;
}
