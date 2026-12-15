import type { Day, Topic } from '@tinytrails/content';

export interface ActivityResult {
  /** Item labels the child found hard; they come back in next week's revision. */
  missedItems?: string[];
  /** Set by the parent_card component: how the grown-up finished the card. */
  parentCard?: 'done' | 'later';
}

export interface ActivityProps {
  day: Day;
  topic: Topic;
  childName: string;
  /** Speaks a line. Resolve placeholders with `line()` first. */
  say: (text: string) => void;
  /** Resolves "@praise", "{childName}" and friends in a spec voice line. */
  line: (text: string, vars?: Record<string, string>) => string;
  onDone: (result?: ActivityResult) => void;
}
