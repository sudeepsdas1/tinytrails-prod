import type { Day, LevelNumber, LevelSpec, Topic } from './schema';

// The JSON is validated by `pnpm --filter @tinytrails/content validate` (run in CI), so the
// runtime loader does not re-parse 4 MB of JSON with zod on a phone.
// `require` keeps TypeScript from inferring a type for the huge JSON files.
const loaders: Record<LevelNumber, () => unknown> = {
  1: () => require('../data/age2_level1.json'),
  2: () => require('../data/age3_level2.json'),
};

const cache = new Map<LevelNumber, LevelSpec>();

/** Level 1 is age 2, level 2 is age 3. Loaded once and cached. */
export function getLevel(level: LevelNumber): LevelSpec {
  const cached = cache.get(level);
  if (cached) return cached;
  const loader = loaders[level];
  if (!loader) throw new Error(`Unknown level: ${String(level)}`);
  const spec = loader() as LevelSpec;
  cache.set(level, spec);
  return spec;
}

/** Day numbers start at 1. Returns undefined when the day does not exist. */
export function getDay(level: LevelNumber, day: number): Day | undefined {
  return getLevel(level).days[day - 1];
}

const TOPIC_ID = /^a([23])-d(\d{3})-t(\d)$/;

/** Topic ids look like `a2-d001-t1` (age 2, day 1, topic 1). */
export function getTopic(topicId: string): Topic | undefined {
  const m = TOPIC_ID.exec(topicId);
  if (!m) return undefined;
  const level = (Number(m[1]) - 1) as LevelNumber;
  return getDay(level, Number(m[2]))?.topics[Number(m[3]) - 1];
}
