import { existsSync } from 'node:fs';
import path from 'node:path';
import { SAMPLES, checkNickname, mergeBoard } from '@/features/leaderboard/api';
import {
  ALL_LETTERS_DAY,
  COUNT_TO_20_DAY,
  TROPHIES,
  earnedTrophies,
  type TrophyStats,
} from '@/features/memories/trophies';
import { instrumentSound } from '@/features/audio/sounds';
import { GIFTS, giftSound, nextGift, unopenedGifts } from '@/features/gifts/gifts';

interface DayJson {
  journeyDay: number;
  letter?: string;
  activities: { type: string; title: string }[];
}
const DAYS = require('../../../../packages/content/level1/days.json') as DayJson[];

describe('gifts', () => {
  it('has 36 gifts, one every 10 days, each with a sound the app has', () => {
    expect(GIFTS).toHaveLength(36);
    expect(GIFTS.map((g) => g.day)).toEqual(Array.from({ length: 36 }, (_, i) => (i + 1) * 10));
    for (const g of GIFTS) {
      expect(instrumentSound(g.sound)).not.toBeNull();
      expect(giftSound(g)).toBe(g.sound);
    }
  });

  it('has every picture: still, glowing outline and turning picture, and the box states', () => {
    const assets = path.resolve(__dirname, '../../assets/gifts');
    for (const g of GIFTS)
      for (const f of [`gift_${g.id}`, `gift_${g.id}_soon`, `gift_${g.id}_spin`])
        expect(existsSync(path.join(assets, `${f}.webp`))).toBe(true);
    for (const k of ['plain', 'gold'])
      for (const f of ['0', '1', '2', '3', 'open', 'opened'])
        expect(existsSync(path.join(assets, `box_${k}_${f}.webp`))).toBe(true);
    for (const t of TROPHIES) {
      expect(existsSync(path.join(assets, `trophy_${t.emblem}.webp`))).toBe(true);
      expect(existsSync(path.join(assets, `trophy_${t.emblem}_soon.webp`))).toBe(true);
    }
  });

  it('keeps a won gift in its box until it is opened, and knows the next one to win', () => {
    const done = new Set([10, 20, 30, 31]);
    const isDone = (d: number) => done.has(d);
    expect(unopenedGifts(isDone, [10]).map((g) => g.day)).toEqual([20, 30]);
    expect(unopenedGifts(isDone, [10, 20, 30])).toHaveLength(0);
    expect(nextGift(isDone)?.day).toBe(40);
    expect(nextGift(() => true)).toBeUndefined();
  });
});

describe('trophies', () => {
  const none: TrophyStats = { isDone: () => false, daysDone: 0, longestStreak: 0, storyStar: false, rhymeStar: false };

  it('are earned from finished days and streaks', () => {
    expect(earnedTrophies(none)).toHaveLength(0);
    expect(earnedTrophies({ ...none, daysDone: 1 }).map((t) => t.id)).toEqual(['first-day']);
    expect(earnedTrophies({ ...none, daysDone: 7, longestStreak: 7 }).map((t) => t.id)).toEqual(['first-day', 'streak7']);
    const all: TrophyStats = { isDone: () => true, daysDone: 360, longestStreak: 30, storyStar: true, rhymeStar: true };
    expect(earnedTrophies(all)).toHaveLength(TROPHIES.length);
  });

  it('match the curriculum: every letter met, and counting to 20', () => {
    const firstZ = DAYS.find((d) => d.letter === 'Z')?.journeyDay;
    expect(ALL_LETTERS_DAY).toBe(firstZ);
    const first20 = DAYS.find((d) => d.activities.some((a) => a.type !== 'revision' && /\bnumber 20\b/i.test(a.title)));
    expect(COUNT_TO_20_DAY).toBe(first20?.journeyDay);
    // no earlier day teaches a number above 19
    expect(earnedTrophies({ ...none, isDone: (d) => d === COUNT_TO_20_DAY }).map((t) => t.id)).toEqual(['count20']);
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
