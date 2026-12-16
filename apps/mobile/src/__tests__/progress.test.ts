import { getDay, getLevel } from '@tinytrails/content';
import { addDays, diffDays, shortDate } from '@/features/progress/dates';
import { computeStreak } from '@/features/progress/streak';
import { courseDay, isUnlocked, nextDayToPlay, opensOnDate } from '@/features/progress/unlock';
import { resolveLine } from '@/features/player/lines';
import { buildSteps } from '@/features/player/steps';
import { buildTrailRows, rowOffsets } from '@/features/trail/rows';

describe('dates', () => {
  it('counts days across month ends and daylight saving', () => {
    expect(diffDays('2027-01-31', '2027-02-01')).toBe(1);
    expect(diffDays('2027-03-27', '2027-03-29')).toBe(2);
    expect(addDays('2027-12-31', 1)).toBe('2028-01-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(shortDate('2027-01-05')).toBe('5 Jan');
  });
});

describe('weekly unlock', () => {
  it('opens days 1-7 on day 1, 8-14 on day 8', () => {
    expect(courseDay('2027-01-01', '2027-01-01')).toBe(1);
    expect(isUnlocked(1, 1)).toBe(true);
    expect(isUnlocked(8, 7)).toBe(false);
    expect(isUnlocked(8, courseDay('2027-01-01', '2027-01-08'))).toBe(true);
  });
  it('never goes below day 1 when the start date is in the future', () => {
    expect(courseDay('2027-01-10', '2027-01-01')).toBe(1);
  });
  it('tells a family when a locked chapter opens', () => {
    expect(opensOnDate('2027-01-01', 8)).toBe('2027-01-08');
  });
  it('picks the first unfinished open day', () => {
    expect(nextDayToPlay(7, (d) => d <= 2)).toBe(3);
    expect(nextDayToPlay(7, () => true)).toBe(7);
  });
  it('matches the spec: every day of both levels opens on the first day of its week', () => {
    for (const level of [1, 2] as const) {
      for (const d of getLevel(level).days) {
        expect(d.unlock.opensOnDay).toBe(Math.floor((d.day - 1) / 7) * 7 + 1);
      }
    }
  });
});

describe('streak', () => {
  it('is zero with no activity', () =>
    expect(computeStreak([], '2027-01-05')).toEqual({ current: 0, longest: 0 }));
  it('counts consecutive days ending today', () => {
    expect(computeStreak(['2027-01-03', '2027-01-04', '2027-01-05'], '2027-01-05').current).toBe(3);
  });
  it('stays alive when today has not been played yet', () => {
    expect(computeStreak(['2027-01-03', '2027-01-04'], '2027-01-05').current).toBe(2);
  });
  it('resets after a missed day but remembers the longest run', () => {
    const r = computeStreak(['2027-01-01', '2027-01-02', '2027-01-03', '2027-01-06'], '2027-01-06');
    expect(r).toEqual({ current: 1, longest: 3 });
  });
  it('counts two chapters on one day once', () => {
    expect(computeStreak(['2027-01-05', '2027-01-05'], '2027-01-05').current).toBe(1);
  });
});

describe('voice lines', () => {
  const defaults = { '@praise': ['Well done, {childName}!', 'Yay!'] };
  it('fills the child name', () => {
    expect(resolveLine('Hi {childName}! Ready?', { childName: 'Mia', defaults })).toBe(
      'Hi Mia! Ready?',
    );
  });
  it('picks a default line', () => {
    expect(resolveLine('@praise', { childName: 'Mia', defaults, pick: () => 0 })).toBe(
      'Well done, Mia!',
    );
  });
  it('drops unknown placeholders and tidies spaces', () => {
    expect(resolveLine('Find the {target} , {childName}', { childName: 'Mia', defaults })).toBe(
      'Find the, Mia',
    );
  });
  it('uses supplied values', () => {
    expect(
      resolveLine('Tap {target}', { childName: 'Mia', defaults, vars: { target: 'red' } }),
    ).toBe('Tap red');
  });
  it('returns nothing for an unknown default group', () => {
    expect(resolveLine('@nope', { childName: 'Mia', defaults })).toBe('');
  });
});

describe('day steps', () => {
  it('runs intro, then revision, task intro, activity (+ parent card) per topic, then outro', () => {
    const day = getDay(1, 1);
    if (!day) throw new Error('day 1 missing');
    const steps = buildSteps(day);
    expect(steps[0]).toEqual({ kind: 'intro' });
    expect(steps.at(-1)).toEqual({ kind: 'outro' });
    day.topics.forEach((t, i) => {
      const at = steps.findIndex((s) => s.kind === 'revision' && s.topic === i);
      const activity = t.component === 'parent_card' ? at + 1 : at + 2;
      if (activity === at + 2) expect(steps[at + 1]).toEqual({ kind: 'task', topic: i });
      expect(steps[activity]).toEqual({ kind: 'activity', topic: i });
      expect(steps[activity + 1]?.kind === 'parentCard').toBe(
        Boolean(t.parentCard) && t.component !== 'parent_card',
      );
    });
  });
  it('every day of both levels builds a valid sequence', () => {
    for (const level of [1, 2] as const) {
      for (const d of getLevel(level).days) {
        const steps = buildSteps(d);
        const perTopic = d.topics.reduce(
          (n, t) =>
            n +
            (t.component === 'parent_card' ? 2 : 3) +
            (t.parentCard && t.component !== 'parent_card' ? 1 : 0),
          0,
        );
        expect(steps).toHaveLength(perTopic + 2);
      }
    }
  });
});

describe('trail rows', () => {
  it('has one day row per day plus month and week headers', () => {
    const days = getLevel(1).days;
    const rows = buildTrailRows(days);
    expect(rows.filter((r) => r.kind === 'day')).toHaveLength(365);
    expect(rows.filter((r) => r.kind === 'month')).toHaveLength(12);
    const offsets = rowOffsets(rows);
    expect(offsets[0]).toBe(0);
    expect(offsets.every((o, i) => i === 0 || o > (offsets[i - 1] ?? 0))).toBe(true);
  });
});
