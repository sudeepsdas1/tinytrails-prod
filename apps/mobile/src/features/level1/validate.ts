import type { Level1Activity, Level1Day, Level1Month, SkillsFile } from '@tinytrails/content';
import { clipKey, sentencesOf } from '../audio/lines';
import { artSlugFor, COLOR_HEX, colourOf, derivePlan, isGroupArt, spokenLines, type Option, type Plan, type Round } from './derive';

/**
 * Checks every Level 1 activity the way the app builds it (derivePlan), so a card can never show a
 * question without its answer, the wrong number of things, a colour that is not taught yet, a
 * missing picture or a revision that points nowhere. Pure: the caller passes the data in, so the
 * same checks run in Jest and in `tools/validate-activities.ts` (which writes the report).
 */

export type Check = 'answer' | 'count' | 'distractor' | 'syllabus' | 'asset' | 'voice' | 'revision' | 'story';

export interface Problem {
  check: Check;
  day: number;
  /** "l1-d004-a4 Count the ducks" (or a story id). */
  where: string;
  message: string;
}

export interface StoryCheckItem {
  id: string;
  question: { prompt: string; choices: string[]; answer: string };
}

export interface ValidateInput {
  days: Level1Day[];
  months: Level1Month[];
  skills: SkillsFile;
  hasArt: (slug: string) => boolean;
  /** Clip keys of the lines listed for recording (tools/voice/h2/lines.json). */
  voiceKeys?: Set<string>;
  /** Clip keys that have a recorded clip (the local manifest), when it is on this machine. */
  recorded?: Set<string>;
  stories?: readonly StoryCheckItem[];
  /** "What your child learns this month" from each H2 month file, when the files are here. */
  monthLearns?: Record<number, Record<string, string>>;
}

export interface ValidateResult {
  problems: Problem[];
  activities: number;
  days: number;
}

const SHAPES = new Set(['circle', 'square', 'rectangle', 'triangle', 'oval', 'diamond', 'star', 'heart']);
const POSITION_WORDS = ['in', 'out', 'on', 'under', 'up', 'down', 'next to', 'behind', 'left', 'right'];

type Category = 'letters' | 'numbers' | 'colours' | 'shapes';

/** What an option stands for in the skills map ("letters:B", "colours:red"), if anything. */
function itemOf(o: Option): { cat: Category; id: string } | null {
  if (o.glyph) {
    if (/^[A-Za-z]$/.test(o.glyph)) return { cat: 'letters', id: `letters:${o.glyph.toUpperCase()}` };
    if (/^\d+$/.test(o.glyph)) return { cat: 'numbers', id: `numbers:${o.glyph.padStart(2, '0')}` };
    return null;
  }
  const word = (o.word ?? '').trim().toLowerCase();
  if (o.color || COLOR_HEX[word]) return word && COLOR_HEX[word] ? { cat: 'colours', id: `colours:${word === 'gray' ? 'grey' : word}` } : null;
  const coloured = colourOf(word);
  if (coloured) return { cat: 'colours', id: `colours:${coloured.colour === 'gray' ? 'grey' : coloured.colour}` };
  if (SHAPES.has(word)) return { cat: 'shapes', id: `shapes:${word}` };
  return null;
}

/** How an option looks: two options with the same key look the same to a child. */
function lookOf(o: Option, hasArt: (s: string) => boolean): string {
  const base = o.glyph ? `g:${o.glyph}` : o.color ? `c:${o.color}` : `w:${artSlugFor(o.word ?? '', hasArt, o.one) ?? o.word ?? ''}:${colourOf(o.word ?? '')?.colour ?? ''}`;
  return [base, o.scale ?? 1, o.stretchX ?? 1, o.stretchY ?? 1, o.faded ? 'f' : '', o.silhouette ? 's' : '', o.tint ?? '', o.label ?? ''].join('|');
}

/** All the pictures a plan puts on screen, with whether each must be exactly one thing. */
function picturesOf(plan: Plan): Option[] {
  const out: Option[] = [];
  const word = (w: string, one = false): Option => ({ id: w, word: w, one });
  switch (plan.mode) {
    case 'rounds':
      for (const r of plan.rounds) out.push(...r.options, ...(r.show ?? []));
      break;
    case 'count':
      out.push(word(plan.word, true));
      if (plan.ask) out.push(...plan.ask.options);
      break;
    case 'speak':
      if (plan.word) out.push(word(plan.word));
      break;
    case 'sort':
      out.push(...plan.items.map((i) => i.option), ...plan.bins);
      break;
    case 'paint':
      out.push(word(plan.picture), ...plan.pots);
      break;
    case 'feed':
      out.push(word(plan.animal), word(plan.food, true));
      break;
    case 'position':
      out.push(word(plan.mover), word(plan.place));
      break;
    case 'memory':
      out.push(...plan.items.map((w) => word(w)));
      break;
    case 'jigsaw':
      out.push(word(plan.picture));
      break;
    case 'timer':
      for (const s of plan.steps) if (s.option) out.push(s.option);
      break;
    default:
      break;
  }
  return out;
}

const lower = (xs: string[]) => xs.map((x) => x.trim().toLowerCase()).filter(Boolean);
const listOf = (text: string | undefined) => lower((text ?? '').replace(/\s*\([^)]*\)/g, '').split(/[,;]/));

/** What the months up to and including `month` teach, from months.json. */
function taughtByMonth(months: Level1Month[], month: number) {
  const upTo = months.filter((m) => m.month <= month);
  const learn = (key: string) => upTo.flatMap((m) => listOf((m.learns as Record<string, string | undefined>)[key]));
  const numbers = upTo.flatMap((m) => [...((m.learns as Record<string, string | undefined>).Numbers ?? '').matchAll(/(\d+)\s*to\s*(\d+)/g)].map((x) => Number(x[2])));
  return {
    colours: new Set(learn('Colours').map((c) => (c === 'gray' ? 'grey' : c))),
    shapes: new Set(learn('Shapes')),
    positions: learn('Size and position').join(' '),
    maxNumber: Math.max(0, ...numbers),
  };
}

export function validateActivities(input: ValidateInput): ValidateResult {
  const { days, months, skills, hasArt } = input;
  const problems: Problem[] = [];
  const firstDay = new Map<string, number>();
  const byCat = new Map<Category, { id: string; day: number }[]>();
  for (const area of skills.areas)
    for (const item of area.items) {
      firstDay.set(item.id, item.day);
      const cat = area.id as Category;
      if (['letters', 'numbers', 'colours', 'shapes'].includes(cat)) byCat.set(cat, [...(byCat.get(cat) ?? []), { id: item.id, day: item.day }]);
    }
  const dayById = new Map(days.map((d) => [d.journeyDay, d]));
  let activities = 0;

  for (const day of days) {
    const taught = taughtByMonth(months, day.month);
    for (const a of day.activities) {
      activities += 1;
      const where = `${a.id} ${a.title}`;
      const add = (check: Check, message: string) => problems.push({ check, day: day.journeyDay, where, message });
      if (a.component === 'parent_card') continue;
      let plan: Plan;
      try {
        plan = derivePlan(a);
      } catch (e) {
        add('answer', `the game could not be built: ${(e as Error).message}`);
        continue;
      }
      checkRevision(a, day, dayById, add);
      checkAnswers(plan, a, hasArt, add);
      checkCounts(plan, a, hasArt, add);
      checkDistractors(plan, day.journeyDay, firstDay, byCat, hasArt, add);
      checkSyllabus(plan, a, day, taught, firstDay, add);
      checkAssets(plan, hasArt, add);
      checkVoice(plan, input.voiceKeys, input.recorded, add);
    }
  }

  for (const item of input.stories ?? []) {
    const { choices, answer } = item.question;
    const add = (message: string) => problems.push({ check: 'story', day: 0, where: item.id, message });
    if (!choices.includes(answer)) add(`the answer "${answer}" is not one of the choices (${choices.join(', ')})`);
    if (new Set(choices).size !== choices.length) add(`the choices repeat: ${choices.join(', ')}`);
  }

  if (input.monthLearns)
    for (const m of months) {
      const fromFile = input.monthLearns[m.month];
      const add = (message: string) => problems.push({ check: 'syllabus', day: m.firstDay, where: `month ${m.month}`, message });
      if (!fromFile) {
        add('the month file has no "What your child learns this month" section');
        continue;
      }
      for (const [key, value] of Object.entries(fromFile))
        if ((m.learns as Record<string, string | undefined>)[key] !== value) add(`"${key}" is "${(m.learns as Record<string, string | undefined>)[key] ?? ''}" in the app but "${value}" in the month file`);
    }

  return { problems, activities, days: days.length };
}

type Add = (check: Check, message: string) => void;

function checkRevision(a: Level1Activity, day: Level1Day, dayById: Map<number, Level1Day>, add: Add) {
  if (a.type !== 'revision') return;
  const ref = a.replayOf;
  if (!ref) return add('revision', 'a revision card with nothing to replay');
  if (ref.journeyDay >= day.journeyDay) add('revision', `replays day ${ref.journeyDay}, which is not before day ${day.journeyDay}`);
  const target = dayById.get(ref.journeyDay)?.activities.find((x) => x.id === ref.activityId);
  if (!target) return add('revision', `replays ${ref.activityId} on day ${ref.journeyDay}, which does not exist`);
  if (target.title !== ref.title) add('revision', `replays "${ref.title}" but day ${ref.journeyDay} has "${target.title}"`);
  if (target.component !== a.component) add('revision', `is a ${a.component} but replays a ${target.component}`);
}

function checkRound(r: Round, label: string, hasArt: (s: string) => boolean, add: Add) {
  if (r.options.length === 0) return add('answer', `${label}: no choices are shown`);
  if (r.right === 'any') return;
  const ids = new Set(r.options.map((o) => o.id));
  if (r.right.length === 0) return add('answer', `${label}: "${r.say}" has no right answer among the choices`);
  for (const id of r.right) if (!ids.has(id)) add('answer', `${label}: the right answer ${id} is not shown`);
  if ((r.need ?? 1) > r.right.length) add('answer', `${label}: needs ${r.need} right taps but only ${r.right.length} are right`);
  const right = new Set(r.right);
  const looks = new Map<string, Option>();
  for (const o of r.options) {
    const look = lookOf(o, hasArt);
    const seen = looks.get(look);
    if (seen) {
      if (right.has(seen.id) !== right.has(o.id)) add('distractor', `${label}: a wrong choice looks the same as the answer (${o.glyph ?? o.word ?? o.color})`);
      else if (!right.has(o.id)) add('distractor', `${label}: the same wrong choice is shown twice (${o.glyph ?? o.word ?? o.color})`);
    }
    looks.set(look, o);
  }
}

function checkAnswers(plan: Plan, a: Level1Activity, hasArt: (s: string) => boolean, add: Add) {
  switch (plan.mode) {
    case 'rounds':
      if (plan.rounds.length === 0) add('answer', 'the game has no rounds');
      plan.rounds.forEach((r, i) => checkRound(r, `round ${i + 1}`, hasArt, add));
      break;
    case 'count':
      if (plan.ask) {
        checkRound(plan.ask, '"How many?"', hasArt, add);
        const shown = plan.ask.options.find((o) => plan.ask!.right !== 'any' && plan.ask!.right.includes(o.id));
        if (shown?.glyph !== String(plan.total)) add('answer', `"How many?" accepts ${shown?.glyph ?? 'nothing'} but ${plan.total} are shown`);
      }
      break;
    case 'paint':
      if (plan.answer && !plan.pots.some((p) => p.word === plan.answer)) add('answer', `the right colour ${plan.answer} has no paint pot (${plan.pots.map((p) => p.word).join(', ')})`);
      break;
    case 'sort': {
      const bins = new Set(plan.bins.map((b) => b.id));
      for (const it of plan.items) if (!bins.has(it.bin)) add('answer', `"${it.option.word}" has no basket to go in`);
      if (plan.items.length === 0) add('answer', 'nothing to sort');
      break;
    }
    case 'memory':
      if (plan.items.length < 2) add('answer', `a pairs game needs at least 2 pictures, has ${plan.items.length}`);
      break;
    case 'position':
      if (plan.rounds.length === 0) add('answer', 'no position rounds');
      break;
    default:
      break;
  }
  void a;
}

function checkCounts(plan: Plan, a: Level1Activity, hasArt: (s: string) => boolean, add: Add) {
  const p = a.params as Record<string, unknown>;
  const single = (word: string, what: string) => {
    const slug = artSlugFor(word, hasArt, true);
    if (slug && isGroupArt(slug)) add('count', `${what}: each "${word}" shows the picture "${slug}", which has more than one in it`);
  };
  if (plan.mode === 'count') {
    single(plan.word, 'counting');
    if (typeof p.total === 'number' && p.total !== plan.total) add('count', `the card counts ${p.total} but the game shows ${plan.total}`);
  }
  if (plan.mode === 'feed') {
    single(plan.food, 'feeding');
    if (plan.total < plan.target) add('count', `the animal wants ${plan.target} but only ${plan.total} are there`);
    if (typeof p.target === 'number' && p.target !== plan.target) add('count', `the card asks for ${p.target} but the game asks for ${plan.target}`);
  }
  if (plan.mode === 'rounds')
    for (const r of plan.rounds) {
      const shown = r.show ?? [];
      const n = a.component === 'tap_reveal' && p.kind === 'number' ? Number(p.subject) : NaN;
      if (Number.isFinite(n) && shown.length > 0) {
        if (shown.length !== n) add('count', `"${p.subject}" is shown with ${shown.length} pictures`);
        for (const o of shown) single(o.word ?? '', `number ${p.subject}`);
        break;
      }
    }
}

function checkDistractors(
  plan: Plan,
  dayNo: number,
  firstDay: Map<string, number>,
  byCat: Map<Category, { id: string; day: number }[]>,
  hasArt: (s: string) => boolean,
  add: Add,
) {
  const rounds: Round[] = plan.mode === 'rounds' ? plan.rounds : plan.mode === 'count' && plan.ask ? [plan.ask] : [];
  for (const [i, r] of rounds.entries()) {
    if (r.right === 'any') continue;
    const right = new Set(r.right);
    const used = new Set(r.options.map((o) => itemOf(o)?.id).filter(Boolean));
    for (const o of r.options) {
      if (right.has(o.id)) continue;
      const item = itemOf(o);
      if (!item) continue;
      const first = firstDay.get(item.id);
      if (first === undefined || first <= dayNo) continue;
      // "Where possible": only a problem if something already taught could have been used instead.
      const instead = (byCat.get(item.cat) ?? []).filter((x) => x.day <= dayNo && !used.has(x.id)).map((x) => x.id.split(':')[1]);
      if (instead.length > 0)
        add('distractor', `round ${i + 1}: the wrong choice ${item.id.split(':')[1]} is first taught on day ${first}; ${instead.slice(0, 4).join(', ')} could be used`);
    }
  }
  void hasArt;
}

function checkSyllabus(
  plan: Plan,
  a: Level1Activity,
  day: Level1Day,
  taught: ReturnType<typeof taughtByMonth>,
  firstDay: Map<string, number>,
  add: Add,
) {
  const p = a.params as Record<string, unknown>;
  const s = (k: string) => (typeof p[k] === 'string' ? (p[k] as string) : undefined);
  const notYet = (id: string, what: string) => {
    const first = firstDay.get(id);
    if (first !== undefined && first > day.journeyDay) add('syllabus', `${what} is used on day ${day.journeyDay} but first taught on day ${first}`);
  };
  // Letters.
  const meetLetter = /^Meet the letter ([A-Z])$/.exec(a.title)?.[1];
  if (meetLetter && day.letter && meetLetter !== day.letter) add('syllabus', `meets ${meetLetter} on a day for the letter ${day.letter}`);
  const letters = [
    a.component === 'tap_reveal' && s('kind') === 'letter' ? s('subject') : undefined,
    a.component === 'voice_answer' ? s('letter') : undefined,
    a.component === 'trace' && /^[A-Za-z]$/.test(s('glyph') ?? '') ? s('glyph') : undefined,
  ].filter((x): x is string => !!x);
  for (const l of letters) notYet(`letters:${l.toUpperCase()}`, `the letter ${l.toUpperCase()}`);
  // Numbers.
  if (a.component === 'tap_reveal' && s('kind') === 'number' && s('subject')) notYet(`numbers:${s('subject')!.padStart(2, '0')}`, `the number ${s('subject')}`);
  if (plan.mode === 'count' && taught.maxNumber > 0 && plan.total > Math.max(taught.maxNumber, 10)) add('syllabus', `counts to ${plan.total}, past this month's numbers (up to ${taught.maxNumber})`);
  // Colours.
  const colours = [
    a.component === 'tap_reveal' && s('kind') === 'colour' ? s('colour') : undefined,
    a.component === 'bubble_pop' ? s('colour') : undefined,
    a.component === 'paint' ? s('answerColour') : undefined,
  ].filter((x): x is string => !!x);
  for (const c of colours) {
    const colour = c.toLowerCase() === 'gray' ? 'grey' : c.toLowerCase();
    if (!taught.colours.has(colour)) add('syllabus', `teaches ${colour}, which is not in the colours for months 1 to ${day.month}`);
  }
  // Shapes.
  const shapes = [a.component === 'tap_reveal' && s('kind') === 'shape' ? s('subject') : undefined].filter((x): x is string => !!x);
  for (const sh of shapes) if (!taught.shapes.has(sh.toLowerCase())) add('syllabus', `teaches the ${sh}, which is not in the shapes for months 1 to ${day.month}`);
  // Positions.
  if (plan.mode === 'position')
    for (const r of plan.rounds)
      if (POSITION_WORDS.includes(r.word) && !new RegExp(`\\b${r.word}\\b`).test(taught.positions) && !/all positions/.test(taught.positions))
        add('syllabus', `uses "${r.word}", which is not in the positions for months 1 to ${day.month}`);
}

function checkAssets(plan: Plan, hasArt: (s: string) => boolean, add: Add) {
  const missing = new Set<string>();
  for (const o of picturesOf(plan)) {
    if (o.glyph || o.color) continue;
    const word = (o.word ?? '').trim();
    if (!word) continue;
    const low = word.toLowerCase();
    if (COLOR_HEX[low] || SHAPES.has(colourOf(low)?.thing ?? low)) continue;
    if (!artSlugFor(word, hasArt, o.one)) missing.add(word);
  }
  for (const w of missing) add('asset', `no picture for "${w}" (a placeholder would show)`);
}

function checkVoice(plan: Plan, voiceKeys: Set<string> | undefined, recorded: Set<string> | undefined, add: Add) {
  if (!voiceKeys) return;
  const notListed = new Set<string>();
  const notRecorded = new Set<string>();
  for (const line of spokenLines(plan))
    for (const sentence of sentencesOf(line)) {
      const key = clipKey(sentence);
      if (!voiceKeys.has(key)) notListed.add(sentence);
      else if (recorded && !recorded.has(key)) notRecorded.add(sentence);
    }
  for (const s of notListed) add('voice', `"${s}" is not in the recording list`);
  for (const s of notRecorded) add('voice', `"${s}" has no recorded clip yet`);
}

/** The report, grouped by check. */
export function reportMarkdown(result: ValidateResult, title: string): string {
  const order: Check[] = ['answer', 'count', 'distractor', 'syllabus', 'asset', 'voice', 'revision', 'story'];
  const names: Record<Check, string> = {
    answer: 'Right answer present',
    count: 'Counts match',
    distractor: 'Wrong choices are fair',
    syllabus: 'Matches the syllabus',
    asset: 'Pictures exist',
    voice: 'Voice lines exist',
    revision: 'Revision cards point to a real activity',
    story: 'Story questions',
  };
  const lines = [`# ${title}`, '', `${result.days} days, ${result.activities} activities checked. ${result.problems.length} problems.`, ''];
  lines.push('| Check | Problems |', '| --- | --- |');
  for (const c of order) lines.push(`| ${names[c]} | ${result.problems.filter((p) => p.check === c).length} |`);
  for (const c of order) {
    const list = result.problems.filter((p) => p.check === c);
    if (list.length === 0) continue;
    lines.push('', `## ${names[c]} (${list.length})`, '', '| Day | Activity | Problem |', '| --- | --- | --- |');
    for (const p of list) lines.push(`| ${p.day || ''} | ${p.where.replace(/\|/g, '/')} | ${p.message.replace(/\|/g, '/')} |`);
  }
  return `${lines.join('\n')}\n`;
}
