/** The Level 1 skills map (level1/skills.json, built by scripts/build-skills.ts from the curriculum). */

export interface SkillItem {
  /** "letters:A", "numbers:07", "colours:red", ... */
  id: string;
  /** What the grown-up reads: "A", "7", "red", "in and out". */
  label: string;
  /** The journey day that first teaches it. */
  day: number;
  /** From the teaching card's "why it helps". */
  tip: string;
}

export interface SkillArea {
  id: 'letters' | 'numbers' | 'more-less' | 'colours' | 'shapes' | 'positions' | 'sizes' | 'matching' | 'words';
  label: string;
  /** In teaching order. */
  items: SkillItem[];
}

export interface SkillsFile {
  areas: SkillArea[];
  /** Activity id to the items it practises. */
  practice: Record<string, string[]>;
}

// eslint-disable-next-line @typescript-eslint/no-require-imports
export const level1Skills = require('../../level1/skills.json') as SkillsFile;
