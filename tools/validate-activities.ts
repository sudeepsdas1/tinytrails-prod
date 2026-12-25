/**
 * Checks all 360 Level 1 days the way the app builds them and writes docs/validation-report.md.
 *
 *   pnpm validate:activities            (from the repository root; exits 1 if anything is wrong)
 *   ... -- --out docs/other.md --no-fail
 *
 * The checks live in apps/mobile/src/features/level1/validate.ts (the Jest suite runs them too).
 * Voice clips are checked against the recording list (tools/voice/h2/lines.json), and against the
 * recorded clips when tools/voice/out/h2/manifest.json is on this machine. The H2 month files
 * (Tiny-Trails-Level1-Age2-12-months/) are compared with the app's syllabus when they are present.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { clipKey } from '../apps/mobile/src/features/audio/lines';
import { reportMarkdown, validateActivities } from '../apps/mobile/src/features/level1/validate';
import { SOURCES } from '../packages/art/src/generated/sources';
import { level1Months, level1Outline, level1Skills, loadLevel1Month, storyItems } from '../packages/content/src/index';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const outArg = args.indexOf('--out');
const out = join(root, outArg >= 0 ? (args[outArg + 1] ?? '') : 'docs/validation-report.md');
const noFail = args.includes('--no-fail');

const months = [...new Set(level1Outline.map((d) => d.month))];
const days = months.flatMap((m) => loadLevel1Month(m));

const readJson = <T>(path: string): T | undefined => (existsSync(path) ? (JSON.parse(readFileSync(path, 'utf8')) as T) : undefined);
const lines = readJson<{ text: string }[]>(join(root, 'tools/voice/h2/lines.json'));
const manifest = readJson<{ clips: Record<string, unknown> }>(join(root, 'tools/voice/out/h2/manifest.json'));

/** The "What your child learns this month" list of each H2 month file. */
function monthLearns(): Record<number, Record<string, string>> | undefined {
  const dir = join(root, 'Tiny-Trails-Level1-Age2-12-months');
  if (!existsSync(dir)) return undefined;
  const out: Record<number, Record<string, string>> = {};
  for (const file of readdirSync(dir)) {
    const m = /Month-(\d+)\.md$/.exec(file);
    if (!m) continue;
    const text = readFileSync(join(dir, file), 'utf8');
    const section = /## What your child learns this month\s*\n([\s\S]*?)\n## /.exec(text)?.[1] ?? '';
    const learns: Record<string, string> = {};
    for (const line of section.split('\n')) {
      const item = /^- \*\*(.+?):\*\*\s*(.+)$/.exec(line.trim());
      if (item) learns[item[1]!] = item[2]!.trim();
    }
    out[Number(m[1])] = learns;
  }
  return out;
}

const result = validateActivities({
  days,
  months: level1Months,
  skills: level1Skills,
  hasArt: (slug) => slug in SOURCES,
  voiceKeys: lines ? new Set(lines.map((l) => clipKey(l.text))) : undefined,
  recorded: manifest ? new Set(Object.keys(manifest.clips)) : undefined,
  stories: storyItems,
  monthLearns: monthLearns(),
});

writeFileSync(out, reportMarkdown(result, 'Level 1 activity validation'));
const counts = new Map<string, number>();
for (const p of result.problems) counts.set(p.check, (counts.get(p.check) ?? 0) + 1);
console.log(`${result.days} days, ${result.activities} activities: ${result.problems.length} problems ${JSON.stringify(Object.fromEntries(counts))}`);
console.log(`report: ${out}`);
if (!manifest) console.log('(no local voice manifest: recorded clips were not checked)');
if (result.problems.length > 0 && !noFail) process.exit(1);
