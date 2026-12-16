import type { Day } from '@tinytrails/content';

export type PlayerStep =
  | { kind: 'intro' }
  | { kind: 'revision'; topic: number }
  | { kind: 'task'; topic: number }
  | { kind: 'activity'; topic: number }
  | { kind: 'parentCard'; topic: number }
  | { kind: 'outro' };

/** The order a day runs in (BUILD_SPEC.md): intro, then per topic revision, task introduction, activity, parent card, then outro. */
export function buildSteps(day: Day): PlayerStep[] {
  const steps: PlayerStep[] = [{ kind: 'intro' }];
  // Topics are stored in `order` already (the validator checks this); indexes refer to day.topics.
  day.topics.forEach((topic, i) => {
    steps.push({ kind: 'revision', topic: i });
    // A parent_card topic explains itself on its own card.
    if (topic.component !== 'parent_card') steps.push({ kind: 'task', topic: i });
    steps.push({ kind: 'activity', topic: i });
    // For a parent_card topic the activity screen already is the card.
    if (topic.parentCard && topic.component !== 'parent_card')
      steps.push({ kind: 'parentCard', topic: i });
  });
  steps.push({ kind: 'outro' });
  return steps;
}
