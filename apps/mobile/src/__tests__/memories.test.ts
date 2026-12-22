import { hasIllustration } from '@tinytrails/art';
import { level1Months } from '@tinytrails/content';
import { SAMPLES, checkNickname, mergeBoard } from '@/features/leaderboard/api';
import { TROPHIES, earnedTrophies, toysFrom } from '@/features/memories/trophies';

describe('toys', () => {
  it('has the twelve month toys, won on days 30, 60 ... 360', () => {
    const toys = toysFrom(level1Months);
    expect(toys).toHaveLength(12);
    expect(toys.map((t) => t.day)).toEqual([
      30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360,
    ]);
    expect(toys[0]?.name).toBe('brown teddy bear');
    expect(toys[11]?.name).toBe('shiny gold racing car');
  });

  it('has a drawing for every toy (no placeholder boxes)', () => {
    for (const t of toysFrom(level1Months)) expect(t.art.some((a) => hasIllustration(a))).toBe(true);
  });
});

describe('trophies', () => {
  const none = { daysDone: 0, streak: 0, toffees: 0, goldenToffees: 0 };
  it('are earned as the numbers grow', () => {
    expect(earnedTrophies(none)).toHaveLength(0);
    expect(earnedTrophies({ ...none, daysDone: 7 }).map((t) => t.id)).toEqual([
      'first-day',
      'week',
    ]);
    expect(
      earnedTrophies({ daysDone: 360, streak: 30, toffees: 250, goldenToffees: 100 }),
    ).toHaveLength(TROPHIES.length);
  });
});

describe('leaderboard', () => {
  it('accepts a short plain nickname that is not the child’s name', () => {
    expect(checkNickname('Sunny Fox', 'Maya')).toBeNull();
    expect(checkNickname('M', 'Maya')).not.toBeNull();
    expect(checkNickname('Maya', 'maya')).not.toBeNull();
    expect(checkNickname('a@b.com', 'Maya')).not.toBeNull();
  });

  it('marks every filler entry as a sample and ranks by days', () => {
    const merged = mergeBoard([
      { nickname: 'Real One', buddy: 'lion', days_done: 50, streak: 1, sample: false },
    ]);
    expect(merged[0]?.nickname).toBe('Real One');
    expect(merged).toHaveLength(5);
    expect(merged.filter((e) => e.sample)).toHaveLength(4);
    expect(SAMPLES.every((s) => s.sample)).toBe(true);
    expect(mergeBoard([])).toHaveLength(5);
  });
});
