/**
 * Writes a plain-text review sheet of every playable Level 1 activity, one month per file: the
 * curriculum's own words next to the game the app builds from them (question, pictures, right
 * answers). For reading through all 360 days by eye; the automatic checks are in validate.ts.
 *
 *   pnpm --filter @tinytrails/content exec tsx ../../tools/review-activities.ts <out-folder>
 *
 * Pictures: `ball` = the illustration "ball"; `[A]` = a letter or number block; `(red)` = a colour
 * disc; `red ball>ball` = the "ball" illustration in red; `!!word` = no picture (placeholder).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { derivePlan, artSlugFor, colourOf, COLOR_HEX, type Option, type Plan, type Round } from '../apps/mobile/src/features/level1/derive';
import { playable } from '../apps/mobile/src/features/level1/howto';
import { SOURCES } from '../packages/art/src/generated/sources';
import { level1Outline, loadLevel1Month } from '../packages/content/src/index';

const outDir = resolve(process.argv[2] ?? 'review');
mkdirSync(outDir, { recursive: true });
const has = (slug: string) => slug in SOURCES;

function pic(o: Option): string {
  const mods = [o.silhouette ? 'shadow' : '', o.faded ? 'faded' : '', o.scale && o.scale !== 1 ? `x${o.scale}` : '', o.label && o.label !== o.word ? `"${o.label}"` : '', o.sound ? `sound:${o.sound}` : '']
    .filter(Boolean)
    .join(',');
  const tail = mods ? `{${mods}}` : '';
  if (o.glyph) return `[${o.glyph}]${tail}`;
  if (o.color && !o.word) return `(${o.color})${tail}`;
  const w = (o.word ?? '').trim();
  if (!w) return `?${tail}`;
  if (COLOR_HEX[w.toLowerCase()] && !w.includes(' ')) return `(${w})${tail}`;
  const slug = artSlugFor(w, has, o.one);
  const coloured = colourOf(w);
  if (!slug) return `!!${w}${tail}`;
  if (coloured) return `${w}>${slug}${tail}`;
  return (slug === w.replace(/\s+/g, '_').toLowerCase() ? w : `${w}>${slug}`) + tail;
}

function round(r: Round, i: number): string {
  const ids = new Map(r.options.map((o) => [o.id, pic(o)]));
  const right = r.right === 'any' ? 'any' : r.right.map((id) => ids.get(id) ?? id).join(' ');
  const show = r.show?.length ? ` show[${r.show.map(pic).join(' ')}]` : '';
  const need = r.need ? ` need ${r.need}` : '';
  const after = r.after ? ` → "${r.after}"` : '';
  return `    ${i + 1}) "${r.say}"${show} opts[${r.options.map(pic).join(' ')}] right[${right}]${need}${r.ordered ? ' in order' : ''}${after}`;
}

function game(p: Plan): string[] {
  switch (p.mode) {
    case 'rounds':
      return p.rounds.map(round);
    case 'count':
      return [`    count ${p.total} × ${p.word}${p.ask ? `; then ${round(p.ask, 0).trim()}` : ''}`];
    case 'speak':
      return [`    say-it: ${p.glyph ? `[${p.glyph}]` : p.word ?? '?'} wait ${p.pauseMs / 1000}s`];
    case 'sort':
      return [`    sort into [${p.bins.map(pic).join(' | ')}]: ${p.items.map((x) => `${pic(x.option)}→${x.bin}`).join(', ')}`];
    case 'paint':
      return [`    paint ${p.picture} pots[${p.pots.map(pic).join(' ')}] answer ${p.answer ?? 'any'}`];
    case 'feed':
      return [`    feed ${p.animal} ${p.target} of ${p.total} ${p.food} ("${p.full}")`];
    case 'position':
      return [`    move ${p.mover} / ${p.place}: ${p.rounds.map((r) => `${r.word} "${r.say}"`).join('; ')}`];
    case 'cups':
      return [`    cups ${p.cupsPerRound.join(',')} hiding ${p.hidden}`];
    case 'memory':
      return [`    pairs: ${p.items.join(', ')}`];
    case 'jigsaw':
      return [`    jigsaw ${p.picture} in ${p.pieces}`];
    case 'timer':
      return p.steps.map((s, i) => `    ${i + 1}) ${s.seconds}s "${s.say}"${s.option ? ` ${pic(s.option)}` : ''}`);
    case 'clap':
      return [`    clap ${p.taps} (${p.sound})`];
    case 'draw':
      return [`    draw ${p.glyph ?? 'free'}`];
  }
}

const months = [...new Set(level1Outline.map((d) => d.month))];
let total = 0;
/** template (component/kind → mode) → activity ids */
const templates = new Map<string, string[]>();
/** every picture word → how it is drawn, and where it is used */
const words = new Map<string, { drawn: string; uses: number; first: string }>();
function noteWords(p: Plan, id: string) {
  const opts: Option[] = [];
  if (p.mode === 'rounds') for (const r of p.rounds) opts.push(...r.options, ...(r.show ?? []));
  if (p.mode === 'count' && p.ask) opts.push(...p.ask.options, ...(p.ask.show ?? []));
  if (p.mode === 'sort') opts.push(...p.bins, ...p.items.map((x) => x.option));
  if (p.mode === 'timer') for (const s of p.steps) if (s.option) opts.push(s.option);
  const extra = p.mode === 'count' ? [p.word] : p.mode === 'paint' ? [p.picture] : p.mode === 'feed' ? [p.animal, p.food] : p.mode === 'position' ? [p.mover, p.place] : p.mode === 'memory' ? p.items : p.mode === 'jigsaw' ? [p.picture] : [];
  for (const o of [...opts, ...extra.map((w) => ({ id: 'x', word: w }) as Option)]) {
    if (!o.word || o.glyph) continue;
    const key = o.word.trim().toLowerCase();
    const w = words.get(key);
    if (w) w.uses += 1;
    else words.set(key, { drawn: pic({ ...o, label: undefined, scale: undefined, silhouette: false, faded: false, sound: undefined }), uses: 1, first: id });
  }
}
for (const m of months) {
  const lines: string[] = [];
  for (const day of loadLevel1Month(m)) {
    lines.push(`=== Day ${day.journeyDay}: ${day.title}`);
    for (const a of playable(day)) {
      total += 1;
      const p = derivePlan(a);
      const kind = typeof a.params.kind === 'string' ? `/${a.params.kind}` : '';
      const id = `D${day.journeyDay}.${a.order}`;
      const t = `${a.component}${kind} → ${p.mode}${a.replayOf ? ' (replay)' : ''}`;
      templates.set(t, [...(templates.get(t) ?? []), id]);
      noteWords(p, id);
      lines.push(`D${day.journeyDay}.${a.order} ${a.component}${kind} "${a.title}" [${a.type}${a.replayOf ? ` replay of D${a.replayOf.journeyDay}` : ''}] → ${p.mode}`);
      lines.push(`  TEXT: ${a.what.replace(/\*\*/g, '')}`);
      lines.push(`  VOICE: ${a.voice}`);
      lines.push(`  Q: ${p.intro ? `(${p.intro}) ` : ""}${p.question} | HOW: ${p.howTo}`);
      lines.push(...game(p));
    }
  }
  writeFileSync(join(outDir, `month-${String(m).padStart(2, '0')}.txt`), lines.join('\n') + '\n');
}
const tl = [...templates].sort((a, b) => b[1].length - a[1].length).map(([t, ids]) => `${String(ids.length).padStart(4)}  ${t}   e.g. ${ids.slice(0, 4).join(' ')}`);
writeFileSync(join(outDir, 'templates.txt'), tl.join('\n') + '\n');
const wl = [...words].sort((a, b) => a[0].localeCompare(b[0])).map(([w, x]) => `${w} = ${x.drawn}  (${x.uses}×, ${x.first})`);
writeFileSync(join(outDir, 'words.txt'), wl.join('\n') + '\n');
console.log(`${total} activities written to ${outDir} (${templates.size} templates, ${words.size} picture words)`);
