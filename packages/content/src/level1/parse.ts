import type { Level1Activity, Level1Component, Level1Day, Level1Month } from './schema';
import { LEVEL1_COMPONENTS } from './schema';
import { extractParams } from './params';

export interface ParseProblem {
  where: string;
  message: string;
}

export interface ParsedMonth {
  month: Level1Month;
  days: Level1Day[];
  problems: ParseProblem[];
}

const TYPES = { Solo: 'solo', Parent: 'parent', Revision: 'revision' } as const;

/** Phrases in double quotes, and in single quotes when the quote marks are not apostrophes. */
export function quotesIn(text: string): string[] {
  const plain = text.replace(/\*/g, '');
  const found: { at: number; text: string }[] = [];
  for (const m of plain.matchAll(/["“]([^"”]{2,200})["”]/g))
    found.push({ at: m.index ?? 0, text: (m[1] ?? '').trim() });
  for (const m of plain.matchAll(/(?<![A-Za-z0-9])'([^']{2,80})'(?![A-Za-z0-9])/g))
    found.push({ at: m.index ?? 0, text: (m[1] ?? '').trim() });
  return found.sort((a, b) => a.at - b.at).map((f) => f.text);
}

function field(body: string, label: string): string | undefined {
  const m = new RegExp(`\\*\\*${label}:\\*\\* ([\\s\\S]*?)(?=\\n\\n|$)`).exec(body);
  return m?.[1]?.trim();
}

const unquote = (s: string) => s.replace(/^["“]/, '').replace(/["”]$/, '').trim();

function parseActivity(
  chunk: string,
  journeyDay: number,
  problems: ParseProblem[],
): Level1Activity | null {
  const where = `day ${journeyDay}`;
  const head = /^### (\d+)\. (.+)$/m.exec(chunk);
  if (!head) return null;
  const order = Number(head[1]);
  const title = (head[2] ?? '').trim();
  const at = `${where}, activity ${order} (${title})`;
  const meta =
    /\*\*Type:\*\* (\w+) · \*\*Time:\*\* (\d+) min · \*\*Topic:\*\* (.+?) · \*\*Screen type:\*\* `(\w+)`/.exec(
      chunk,
    );
  if (!meta) {
    problems.push({ where: at, message: 'Type / Time / Topic / Screen type line not found' });
    return null;
  }
  const type = TYPES[meta[1] as keyof typeof TYPES];
  const component = meta[4] as Level1Component;
  if (!type) problems.push({ where: at, message: `unknown type "${meta[1]}"` });
  if (!LEVEL1_COMPONENTS.includes(component))
    problems.push({ where: at, message: `unknown screen type "${component}"` });

  const what = field(chunk, 'What happens');
  const voiceRaw = field(chunk, 'What the voice says');
  const prize = field(chunk, 'Prize');
  const why = field(chunk, 'Why this helps your child');
  const stepsBlock = /\*\*Step by step:\*\*\n([\s\S]*?)(?=\n\n|$)/.exec(chunk)?.[1] ?? '';
  const steps = stepsBlock
    .split('\n')
    .map((l) => /^\d+\. (.*)$/.exec(l.trim())?.[1]?.trim())
    .filter((s): s is string => Boolean(s));
  for (const [name, value] of [
    ['What happens', what],
    ['What the voice says', voiceRaw],
    ['Prize', prize],
    ['Why this helps your child', why],
  ] as const)
    if (!value) problems.push({ where: at, message: `missing "${name}"` });
  if (steps.length === 0) problems.push({ where: at, message: 'no numbered steps' });
  if (!type || !what || !voiceRaw || !prize || !why || steps.length === 0) return null;

  const wrongHint = field(chunk, 'If your child picks the wrong answer');
  const activity: Level1Activity = {
    id: `l1-d${String(journeyDay).padStart(3, '0')}-a${order}`,
    journeyDay,
    order,
    type,
    minutes: Number(meta[2]),
    topic: (meta[3] ?? '').trim(),
    component,
    title,
    what,
    steps,
    voice: unquote(voiceRaw),
    ...(wrongHint ? { wrongHint } : {}),
    prize,
    whyItHelps: why,
    quotes: quotesIn([what, ...steps, wrongHint ?? ''].join('\n')),
    params: {},
  };
  activity.params = extractParams(activity);
  return activity;
}

/** "Day 8: letter C" -> "C". */
const letterOf = (title: string) => /^letter ([A-Z])$/.exec(title)?.[1];

export function parseMonthFile(raw: string): ParsedMonth {
  const text = raw.replace(/\r\n/g, '\n');
  const problems: ParseProblem[] = [];
  const header = /^# Tiny Trails · Level 1 \(age 2\) · Month (\d+): (.+)$/m.exec(text);
  if (!header) throw new Error('Month heading not found');
  const monthNumber = Number(header[1]);
  const theme = (header[2] ?? '').trim();
  const range = /^Journey days (\d+) to (\d+)\./m.exec(text);
  const learnsBlock = /## What your child learns this month\n([\s\S]*?)(?=\n## )/.exec(text)?.[1] ?? '';
  const learns: Record<string, string> = {};
  for (const m of learnsBlock.matchAll(/^- \*\*([^*:]+):\*\* (.+)$/gm))
    learns[(m[1] ?? '').trim()] = (m[2] ?? '').trim();
  const toy = /\*\*End of this month \(day 30\):\*\* your child wins \*\*(.+?)\*\*/.exec(text)?.[1];
  if (!toy) problems.push({ where: `month ${monthNumber}`, message: 'month toy not found' });

  const month: Level1Month = {
    month: monthNumber,
    theme,
    firstDay: Number(range?.[1] ?? (monthNumber - 1) * 30 + 1),
    lastDay: Number(range?.[2] ?? monthNumber * 30),
    learns,
    toy: toy ?? '',
  };

  const days: Level1Day[] = [];
  const sections = text.split(/^(?=## Day \d+: )/m).slice(1);
  for (const section of sections) {
    const h = /^## Day (\d+): (.+)$/m.exec(section);
    const meta = /^Journey day (\d+) · (\d+) activities · about (\d+) minutes$/m.exec(section);
    if (!h || !meta) {
      problems.push({ where: `month ${monthNumber}`, message: `day heading unreadable: ${section.slice(0, 40)}` });
      continue;
    }
    const journeyDay = Number(meta[1]);
    const where = `day ${journeyDay}`;
    const complete = /^\*\*Day complete:\*\* (.+)$/m.exec(section)?.[1]?.trim();
    if (!complete) problems.push({ where, message: 'missing "Day complete"' });
    const body = section.split(/^\*\*Day complete:\*\*/m)[0] ?? section;
    const activities = body
      .split(/^(?=### \d+\. )/m)
      .slice(1)
      .map((chunk) => parseActivity(chunk, journeyDay, problems))
      .filter((a): a is Level1Activity => a !== null);

    if (activities.length !== Number(meta[2]))
      problems.push({
        where,
        message: `heading says ${meta[2]} activities, found ${activities.length}`,
      });
    const title = (h[2] ?? '').trim();
    const monthToy = /month prize: \*\*(.+?)\*\*/.exec(complete ?? '')?.[1];
    days.push({
      id: `l1-d${String(journeyDay).padStart(3, '0')}`,
      journeyDay,
      month: monthNumber,
      dayInMonth: Number(h[1]),
      title,
      ...(letterOf(title) ? { letter: letterOf(title) as string } : {}),
      kind: /review/i.test(title) ? 'review' : 'lesson',
      minutes: Number(meta[3]),
      activities,
      dayComplete: complete ?? '',
      ...(monthToy ? { monthToy } : {}),
    });
  }
  return { month, days, problems };
}

/**
 * Revision cards replay an earlier activity: link each to it and give it that activity's values
 * for one round. Returns the problems found (missing or mismatched original).
 */
export function linkReplays(days: Level1Day[]): ParseProblem[] {
  const problems: ParseProblem[] = [];
  const byDay = new Map(days.map((d) => [d.journeyDay, d]));
  for (const day of days) {
    for (const a of day.activities) {
      if (a.type !== 'revision') continue;
      const m =
        /^A 1-minute replay of \*\*(.+?)\*\*, first played on journey day (\d+) \(month \d+, day \d+\)\./.exec(
          a.what,
        );
      if (!m) {
        problems.push({ where: a.id, message: 'replay text not recognised' });
        continue;
      }
      const from = Number(m[2]);
      const original = byDay
        .get(from)
        ?.activities.find((o) => o.type !== 'revision' && o.title === m[1]);
      if (!original) {
        problems.push({ where: a.id, message: `original "${m[1]}" not found on journey day ${from}` });
        continue;
      }
      if (from >= a.journeyDay)
        problems.push({ where: a.id, message: `replays day ${from}, which is not earlier` });
      a.replayOf = { journeyDay: from, title: original.title, activityId: original.id };
      a.params = { ...original.params, rounds: 1, replay: true };
    }
  }
  return problems;
}
