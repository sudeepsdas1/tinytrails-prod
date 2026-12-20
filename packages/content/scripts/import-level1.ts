/**
 * Imports the 12 Level 1 month files into level1/days.json, level1/months.json
 * and level1/import-report.md.
 *
 *   pnpm --filter @tinytrails/content import-level1 [--src <folder>]
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { daySchema, monthSchema, type Level1Day } from '../src/level1/schema';
import { linkReplays, parseMonthFile, type ParseProblem } from '../src/level1/parse';
import { missingParams } from '../src/level1/params';

const here = dirname(fileURLToPath(import.meta.url));
const pkg = resolve(here, '..');
const argIdx = process.argv.indexOf('--src');
const src = resolve(
  argIdx > 0 ? (process.argv[argIdx + 1] ?? '') : join(pkg, '../../Tiny-Trails-Level1-Age2-12-months'),
);
if (!existsSync(src)) throw new Error(`Month folder not found: ${src}`);

const TOYS = [
  'brown teddy bear', 'red car', 'panda teddy', 'blue bus', 'bunny teddy', 'fire engine',
  'elephant teddy', 'green train', 'lion teddy', 'yellow auto-rickshaw', 'polar bear teddy',
  'gold racing car',
];
const PATTERN = ['revision', 'revision', 'solo', 'solo', 'parent', 'solo', 'solo', 'parent'];

const files = readdirSync(src).filter((f) => /^Level1-Age2-Month-\d+\.md$/.test(f)).sort();
const problems: ParseProblem[] = [];
if (files.length !== 12) problems.push({ where: 'input', message: `expected 12 month files, found ${files.length}` });

const days: Level1Day[] = [];
const months = [];
for (const f of files) {
  const parsed = parseMonthFile(readFileSync(join(src, f), 'utf8'));
  months.push(parsed.month);
  days.push(...parsed.days);
  problems.push(...parsed.problems.map((p) => ({ ...p, where: `${f}: ${p.where}` })));
}
days.sort((a, b) => a.journeyDay - b.journeyDay);
problems.push(...linkReplays(days));

// Checks
if (days.length !== 360) problems.push({ where: 'days', message: `expected 360 days, found ${days.length}` });
days.forEach((d, i) => {
  if (d.journeyDay !== i + 1) problems.push({ where: `day ${d.journeyDay}`, message: `journey day out of sequence (expected ${i + 1})` });
  const r = daySchema.safeParse(d);
  if (!r.success) problems.push({ where: d.id, message: `schema: ${r.error.issues[0]?.message ?? 'invalid'}` });
  const expected = d.journeyDay >= 8 ? 8 : 6;
  if (d.activities.length !== expected && !(d.journeyDay < 8 && d.activities.length === 8))
    problems.push({ where: d.id, message: `has ${d.activities.length} activities` });
  if (d.journeyDay >= 8 && d.activities.length === 8) {
    const got = d.activities.map((a) => a.type);
    if (got.join() !== PATTERN.join()) problems.push({ where: d.id, message: `order pattern is ${got.join(' ')}` });
  }
});
months.forEach((m, i) => {
  const r = monthSchema.safeParse(m);
  if (!r.success) problems.push({ where: `month ${m.month}`, message: `schema: ${r.error.issues[0]?.message ?? 'invalid'}` });
  const want = TOYS[i];
  if (want && !m.toy.toLowerCase().includes(want.toLowerCase().replace(/^(?:a|an) /, '')))
    problems.push({ where: `month ${m.month}`, message: `toy is "${m.toy}", expected "${want}"` });
  if (days.filter((d) => d.month === m.month && d.monthToy).length !== 1)
    problems.push({ where: `month ${m.month}`, message: 'month prize not found on exactly one day' });
});

// Unparsed values per component
const unparsed: { id: string; component: string; title: string; missing: string[] }[] = [];
const perComponent = new Map<string, number>();
const perType = new Map<string, number>();
let total = 0;
for (const d of days)
  for (const a of d.activities) {
    total++;
    perComponent.set(a.component, (perComponent.get(a.component) ?? 0) + 1);
    perType.set(a.type, (perType.get(a.type) ?? 0) + 1);
    const miss = missingParams(a.component, a.params);
    if (miss.length) unparsed.push({ id: a.id, component: a.component, title: a.title, missing: miss });
  }

mkdirSync(join(pkg, 'level1'), { recursive: true });
writeFileSync(join(pkg, 'level1/days.json'), JSON.stringify(days, null, 1) + '\n');
writeFileSync(join(pkg, 'level1/months.json'), JSON.stringify(months, null, 1) + '\n');

// Data-quality notes
const genericTitles = new Map<string, number>();
for (const d of days)
  for (const a of d.activities)
    if (a.type !== 'revision' && ['story', 'song_player', 'pretend_scene', 'fine_motor_game', 'free_draw', 'instrument', 'instrument_beats'].includes(a.component))
      genericTitles.set(a.title, (genericTitles.get(a.title) ?? 0) + 1);
const repeated = [...genericTitles.entries()].filter(([, n]) => n >= 5).sort((a, b) => b[1] - a[1]);
const grammar: string[] = [];
for (const d of days)
  for (const a of d.activities)
    for (const [re, label] of [[/\b1 [a-z]+s\b/, '"1 <plural>"'], [/\btummys\b/, '"tummys"'], [/\bA black-and-white feet\b/, '"A black-and-white feet"']] as const)
      if (re.test(a.what) || re.test(a.voice)) grammar.push(`${a.id} ${label}`);
const malformedVoice = days.flatMap((d) => d.activities.filter((a) => /pieces [A-Z]/.test(a.voice)).map((a) => a.id));

const table = [...perComponent.entries()].sort((a, b) => b[1] - a[1]);
const byComp = new Map<string, typeof unparsed>();
for (const u of unparsed) byComp.set(u.component, [...(byComp.get(u.component) ?? []), u]);

const md = [
  '# Level 1 import report',
  '',
  `Source: \`${src}\``,
  `Generated by \`scripts/import-level1.ts\`. Do not edit by hand.`,
  '',
  '## Summary',
  '',
  `- Months: ${months.length} · Days: ${days.length} · Activities: ${total}`,
  `- By type: ${[...perType.entries()].map(([k, v]) => `${k} ${v}`).join(', ')}`,
  `- Structural problems: ${problems.length}`,
  `- Activities with at least one value not read from the text: ${unparsed.length}`,
  '',
  '## Activities per screen type',
  '',
  '| Screen type | Activities | Value missing |',
  '| --- | ---: | ---: |',
  ...table.map(([k, v]) => `| ${k} | ${v} | ${byComp.get(k)?.length ?? 0} |`),
  '',
  '## Structural problems',
  '',
  ...(problems.length ? problems.map((p) => `- ${p.where}: ${p.message}`) : ['None.']),
  '',
  '## Values that could not be read (not guessed)',
  '',
  ...(unparsed.length
    ? [...byComp.entries()].flatMap(([c, list]) => [
        `### ${c} (${list.length})`,
        ...list.slice(0, 25).map((u) => `- ${u.id} "${u.title}": missing ${u.missing.join(', ')}`),
        ...(list.length > 25 ? [`- … and ${list.length - 25} more`] : []),
        '',
      ])
    : ['None.', '']),
  '## Content problems found in the source text',
  '',
  `- Wording: ${grammar.length} spots, e.g. ${grammar.slice(0, 6).join('; ') || 'none'}`,
  `- Malformed voice line (missing full stop): ${malformedVoice.join(', ') || 'none'}`,
  '- Cards with identical generic text and no story, rhyme or song content (title: times used):',
  ...repeated.map(([t, n]) => `  - ${t}: ${n}`),
  '',
].join('\n');
writeFileSync(join(pkg, 'level1/import-report.md'), md);

console.log(`days ${days.length}, activities ${total}, problems ${problems.length}, unread values ${unparsed.length}`);
if (problems.length) process.exitCode = 1;
