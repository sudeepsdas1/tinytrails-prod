import { hasIllustration } from '@tinytrails/art';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { level1Outline, loadLevel1Month } from '@tinytrails/content';
import { derivePlan, slugCandidates, type Plan } from '@/features/level1/derive';
import { RoundsView } from '@/features/level1/RoundsView';
import { MONTH_SCENERY, SURPRISE_ANIMALS, propFor, surpriseAnimal } from '@/features/trail/scenery';
import { buildForestRows } from '@/features/trail/ForestTrail';

jest.mock('@/features/audio/sounds', () => ({ playSound: jest.fn() }));

const allActivities = () =>
  Array.from({ length: 12 }, (_, i) => loadLevel1Month(i + 1))
    .flat()
    .flatMap((d) => d.activities);

describe('plans for every activity', () => {
  const plans = allActivities().map((a) => ({ a, plan: derivePlan(a) }));

  it('gives every one of the 2,866 activities a playable plan', () => {
    expect(plans).toHaveLength(2866);
    for (const { a, plan } of plans) {
      if (plan.mode === 'rounds') {
        expect(plan.rounds.length).toBeGreaterThan(0);
        for (const r of plan.rounds) {
          expect(r.options.length).toBeGreaterThan(0);
          expect(r.say.length).toBeGreaterThan(0);
          if (r.right !== 'any') {
            const ids = new Set(r.options.map((o) => o.id));
            expect(r.right.every((id) => ids.has(id))).toBe(true);
            expect((r.need ?? 1) <= Math.max(r.right.length, 1)).toBe(true);
          } else {
            expect((r.need ?? 1) <= r.options.length).toBe(true);
          }
        }
      }
      if (plan.mode === 'count') expect(plan.total).toBeGreaterThan(0);
      if (a.component === 'parent_card') expect(plan.mode).toBe('parent');
    }
  });

  it('reports how many activities are fully interactive', () => {
    const count = (m: Plan['mode']) => plans.filter((p) => p.plan.mode === m).length;
    expect(count('watch')).toBeLessThan(plans.length * 0.2);
  });

  it('knows which letter starts a word in first-sound games', () => {
    const a = allActivities().find(
      (x) => x.component === 'audio_choice' && x.params.kind === 'first-sound',
    );
    expect(a).toBeDefined();
    const plan = derivePlan(a!);
    expect(plan.mode === 'rounds' && plan.rounds[0]?.right !== 'any').toBe(true);
  });
});

describe('pictures', () => {
  it('finds art for plurals and articles', () => {
    expect(slugCandidates('ducks')).toContain('duck');
    expect(slugCandidates('A fire engine')[0]).toBe('fire_engine');
  });
});

describe('forest', () => {
  it('has a month of scenery for each month and a unique animal for every tenth day', () => {
    for (let m = 1; m <= 12; m++) {
      expect(MONTH_SCENERY[m]).toBeDefined();
      for (let i = 0; i < 4; i++) expect(hasIllustration(propFor(m, i).slug)).toBe(true);
    }
    expect(new Set(SURPRISE_ANIMALS).size).toBe(36);
    for (const a of SURPRISE_ANIMALS) expect(hasIllustration(a)).toBe(true);
    expect(surpriseAnimal(10)).toBe(SURPRISE_ANIMALS[0]);
    expect(surpriseAnimal(360)).toBe(SURPRISE_ANIMALS[35]);
    expect(surpriseAnimal(9)).toBeUndefined();
  });

  it('lists 360 days under 12 month signs', () => {
    const rows = buildForestRows(level1Outline, {});
    expect(rows.filter((r) => r.kind === 'day')).toHaveLength(360);
    expect(rows.filter((r) => r.kind === 'month')).toHaveLength(12);
  });
});

describe('a round of tapping', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  const rounds = [
    {
      say: 'Tap the cat!',
      options: [
        { id: 'cat', word: 'cat' },
        { id: 'dog', word: 'dog' },
      ],
      right: ['cat'],
    },
  ];

  it('finishes on the right tap and gently repeats on a wrong one', async () => {
    const say = jest.fn();
    const done = jest.fn();
    await render(<RoundsView rounds={rounds} say={say} onAllDone={done} />);
    expect(say).toHaveBeenCalledWith('Tap the cat!');
    await fireEvent.press(screen.getByLabelText('dog'));
    expect(say).toHaveBeenCalledWith('Look again.');
    expect(done).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByLabelText('cat'));
    expect(say).toHaveBeenCalledWith('Yes!');
    expect(done).not.toHaveBeenCalled(); // the cheer is heard first
    await act(async () => {
      jest.advanceTimersByTime(4100);
    });
    expect(done).toHaveBeenCalledTimes(1);
  });

  it('repeats the line after 8 seconds of quiet', async () => {
    const say = jest.fn();
    await render(<RoundsView rounds={rounds} say={say} onAllDone={jest.fn()} />);
    say.mockClear();
    await act(async () => {
      jest.advanceTimersByTime(8100);
    });
    expect(say).toHaveBeenCalledWith('Tap the cat!');
    await act(async () => {
      jest.advanceTimersByTime(8000);
    });
    expect(say).toHaveBeenCalledTimes(2);
  });
});
