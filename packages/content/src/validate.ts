import { COMPONENT_IDS, levelSpecSchema, type LevelSpec } from './schema';

export interface ArtMapEntry {
  svg: string;
  category: string;
  kind: 'illustration' | 'concept';
  label: string;
  status: 'missing' | 'drawn';
}
export type ArtMap = Record<string, ArtMapEntry>;

export interface Issue {
  path: string;
  message: string;
}

export interface ValidationResult {
  level: number;
  issues: Issue[];
  stats: { days: number; topics: number; images: number };
}

const KNOWN = new Set<string>(COMPONENT_IDS);
const CATEGORIES = new Set([
  'animals',
  'food',
  'vehicles',
  'home',
  'body',
  'people',
  'nature',
  'music',
  'feelings',
  'shapes',
  'letters',
  'numbers',
  'scenes',
  'ui',
]);

/** Validates one level's spec JSON against the schema and the rules in BUILD_SPEC.md. */
export function validateLevel(raw: unknown, artMap: ArtMap): ValidationResult {
  const issues: Issue[] = [];
  const parsed = levelSpecSchema.safeParse(raw);
  if (!parsed.success) {
    for (const i of parsed.error.issues.slice(0, 50)) {
      issues.push({ path: i.path.join('.'), message: `schema: ${i.message}` });
    }
    return { level: 0, issues, stats: { days: 0, topics: 0, images: 0 } };
  }
  const spec: LevelSpec = parsed.data;
  const { level, topicsPerDay } = spec.levelInfo;
  const age = level + 1;
  const add = (path: string, message: string) => issues.push({ path, message });

  const declared = Object.keys(spec.components);
  for (const id of declared)
    if (!KNOWN.has(id)) add(`components.${id}`, 'component id is not one of the known 32');
  for (const id of COMPONENT_IDS)
    if (!declared.includes(id)) add(`components.${id}`, 'known component missing from spec');

  const topicIndex = new Map<string, { day: number; topic: string; skillArea: string }>();
  const images = new Set<string>();
  let topics = 0;

  spec.days.forEach((day, di) => {
    const dp = `days[${di}] (${day.id})`;
    if (day.day !== di + 1) add(dp, `day number ${day.day} out of sequence`);
    if (day.id !== `a${age}-d${String(day.day).padStart(3, '0')}`)
      add(dp, `id ${day.id} does not match day ${day.day}`);
    if (day.week !== Math.ceil(day.day / 7))
      add(dp, `week ${day.week} should be ${Math.ceil(day.day / 7)}`);
    if (day.dayOfWeek !== ((day.day - 1) % 7) + 1) add(dp, `dayOfWeek ${day.dayOfWeek} wrong`);
    if (day.unlock.opensOnDay !== (day.week - 1) * 7 + 1)
      add(dp, `unlock.opensOnDay ${day.unlock.opensOnDay} wrong`);
    if ((day.dayOfWeek === 7) !== (day.type === 'story_and_review'))
      add(dp, 'day 7 of each week must be story_and_review, and only day 7');
    if (day.topics.length !== topicsPerDay)
      add(dp, `has ${day.topics.length} topics, expected ${topicsPerDay}`);

    day.topics.forEach((t, ti) => {
      topics++;
      const tp = `${dp} topic ${t.id}`;
      if (t.order !== ti + 1) add(tp, `order ${t.order} out of sequence`);
      if (t.id !== `${day.id}-t${t.order}`) add(tp, `id does not match ${day.id}-t${t.order}`);
      if (!declared.includes(t.component))
        add(tp, `component ${t.component} not declared by the spec`);
      if (t.component === 'parent_card' && !t.parentCard)
        add(tp, 'parent_card topic has no parentCard');
      if (t.component === 'tap_reveal' && t.content.length === 0)
        add(tp, 'tap_reveal has no content items');
      topicIndex.set(t.id, { day: day.day, topic: t.topic, skillArea: t.skillArea });
    });
  });

  // Second pass so revision links can be checked against every earlier topic.
  spec.days.forEach((day) => {
    for (const t of day.topics) {
      const tp = `${day.id} topic ${t.id}`;
      const r = t.revisionFirst;
      if (r.type === 'warmup') {
        if (day.day > 2)
          add(tp, `warm-up revision on day ${day.day} (only days 1 and 2 may use it)`);
      } else {
        const back = day.day - r.fromDay;
        if (back !== 2 && back !== 3)
          add(tp, `revision comes from ${back} days back (must be 2 or 3)`);
        const from = topicIndex.get(r.fromTopicId);
        if (!from) add(tp, `fromTopicId ${r.fromTopicId} does not exist`);
        else {
          if (from.day !== r.fromDay)
            add(tp, `fromTopicId is on day ${from.day} but fromDay is ${r.fromDay}`);
          if (from.topic !== r.fromTopic)
            add(tp, `fromTopic "${r.fromTopic}" differs from "${from.topic}"`);
          if (from.skillArea !== r.fromSkillArea)
            add(tp, `fromSkillArea differs from "${from.skillArea}"`);
        }
      }
      const all = [...t.content, ...(r.type === 'quick_recall' ? r.items : [])];
      for (const item of all) {
        images.add(item.image);
        const m = artMap[item.image];
        if (!m) add(tp, `no art mapping for ${item.image}`);
        else if (!CATEGORIES.has(m.category) || !m.svg.startsWith(`art/${m.category}/`)) {
          add(tp, `art mapping for ${item.image} is malformed`);
        }
      }
    }
  });

  return { level, issues, stats: { days: spec.days.length, topics, images: images.size } };
}

/** Art-map entries that no level uses (stale after a spec change). */
export function unusedArtMapKeys(artMap: ArtMap, used: Set<string>): string[] {
  return Object.keys(artMap).filter((k) => !used.has(k));
}
