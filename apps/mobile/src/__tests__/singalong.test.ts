import { getStoryItem } from '@tinytrails/content';
import { SING_TRACKS } from '@/features/stories/singalong.generated';
import { SingClock, sceneLengths, singSteps, stepAt } from '@/features/stories/singalong';
import { STORY_ART } from '@/features/stories/art.generated';

describe('sing-along rhymes', () => {
  it('has music for every rhyme the app can play, with a time for every line and word', () => {
    const playable = Object.keys(STORY_ART).filter((id) => id.startsWith('rhyme-'));
    expect(playable.length).toBeGreaterThan(0);
    for (const id of playable) {
      const item = getStoryItem(id)!;
      const track = SING_TRACKS[id];
      expect(track).toBeTruthy();
      expect(track!.lines).toHaveLength(item.lines.length);
      track!.lines.forEach((l, k) => {
        expect(l.words).toHaveLength(item.lines[k]!.split(/\s+/).filter(Boolean).length);
        expect(l.start).toBeGreaterThan(0);
        expect(l.end).toBeGreaterThan(l.start);
        // words come in order, inside the line
        l.words.forEach((w, i) => expect(w).toBeGreaterThanOrEqual(i ? l.words[i - 1]! : l.start));
      });
      expect(track!.seconds).toBeGreaterThan(track!.lines[track!.lines.length - 1]!.end);
    }
  });

  it('brings each line up just before it is sung, in order', () => {
    const item = getStoryItem('rhyme-twinkle')!;
    const track = SING_TRACKS['rhyme-twinkle']!;
    const steps = singSteps(item, track);
    expect(steps).toHaveLength(6);
    expect(steps[0]).toEqual({ scene: 0, line: 0, at: 0 });
    for (let k = 1; k < steps.length; k += 1) {
      expect(steps[k]!.at).toBeGreaterThan(steps[k - 1]!.at);
      expect(steps[k]!.at).toBeLessThan(track.lines[k]!.start);
    }
    expect(stepAt(steps, track.lines[2]!.start)).toMatchObject({ scene: 2, line: 0 });
    const lengths = sceneLengths(steps, track.seconds, 6);
    expect(lengths.reduce((a, b) => a + b, 0)).toBeCloseTo(track.seconds, 1);
  });

  it('keeps time on a clock that pauses and follows the music', () => {
    jest.useFakeTimers();
    const clock = new SingClock();
    clock.start();
    jest.advanceTimersByTime(2000);
    expect(clock.now()).toBeCloseTo(2, 1);
    clock.pause();
    jest.advanceTimersByTime(5000);
    expect(clock.now()).toBeCloseTo(2, 1);
    clock.start();
    clock.sync(3.5);
    jest.advanceTimersByTime(500);
    expect(clock.now()).toBeCloseTo(4, 1);
    clock.reset();
    expect(clock.now()).toBe(0);
    jest.useRealTimers();
  });
});
