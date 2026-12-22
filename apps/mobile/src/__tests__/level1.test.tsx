import { hasIllustration } from '@tinytrails/art';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { level1Outline, loadLevel1Month } from '@tinytrails/content';
import { derivePlan, fixLine, isPlural, pluralOf, singularOf, slugCandidates, spokenLines } from '@/features/level1/derive';
import { PaintView, SortView } from '@/features/level1/Games';
import { RoundsView } from '@/features/level1/RoundsView';
import { MONTH_SCENERY, SURPRISE_ANIMALS, propFor, surpriseAnimal } from '@/features/trail/scenery';
import { buildForestRows } from '@/features/trail/ForestTrail';

// This file builds all 2,866 plans and renders games; give slow machines room.
jest.setTimeout(20000);

jest.mock('@/features/audio/sounds', () => ({ playSound: jest.fn(), instrumentSound: () => null }));

const allActivities = () =>
  Array.from({ length: 12 }, (_, i) => loadLevel1Month(i + 1))
    .flat()
    .flatMap((d) => d.activities);

describe('plans for every activity', () => {
  const plans = allActivities().map((a) => ({ a, plan: derivePlan(a) }));

  it('gives every one of the 2,866 activities a playable plan with a guide', () => {
    expect(plans).toHaveLength(2866);
    for (const { plan } of plans) {
      expect(plan.question.length).toBeGreaterThan(0);
      expect(plan.howTo.length).toBeGreaterThan(0);
      expect(plan.guide.length).toBeGreaterThanOrEqual(2);
      switch (plan.mode) {
        case 'rounds':
          expect(plan.rounds.length).toBeGreaterThan(0);
          for (const r of plan.rounds) {
            expect(r.options.length).toBeGreaterThan(0);
            expect(r.say.length).toBeGreaterThan(0);
            if (r.right !== 'any') {
              const ids = new Set(r.options.map((o) => o.id));
              expect(r.right.length).toBeGreaterThan(0);
              expect(r.right.every((id) => ids.has(id))).toBe(true);
              expect((r.need ?? 1) <= r.right.length).toBe(true);
            } else expect((r.need ?? 1) <= r.options.length).toBe(true);
          }
          break;
        case 'count':
          expect(plan.total).toBeGreaterThan(0);
          break;
        case 'sort': {
          const bins = new Set(plan.bins.map((b) => b.id));
          expect(plan.items.length).toBeGreaterThan(0);
          expect(plan.items.every((i) => bins.has(i.bin))).toBe(true);
          break;
        }
        case 'paint':
          expect(plan.pots.length).toBeGreaterThan(0);
          if (plan.answer) expect(plan.pots.map((p) => p.word)).toContain(plan.answer);
          break;
        case 'feed':
          expect(plan.target).toBeGreaterThan(0);
          expect(plan.target).toBeLessThanOrEqual(plan.total);
          break;
        case 'position':
          expect(plan.rounds.length).toBeGreaterThan(0);
          break;
        case 'memory':
          expect(plan.items.length).toBeGreaterThanOrEqual(2);
          break;
        case 'jigsaw':
          expect(plan.pieces).toBeGreaterThanOrEqual(2);
          break;
        case 'timer':
          expect(plan.steps.length).toBeGreaterThan(0);
          break;
        default:
          break;
      }
    }
  });

  it('never reads a letter sound as "d-d"', () => {
    for (const { plan } of plans) {
      const words = spokenLines(plan).join(' ');
      expect(words).not.toMatch(/\b([a-z])-\1\b/);
      // The voice generator knows one sound per letter: "/d/", never "/ks/".
      for (const m of words.matchAll(/\/([a-z]+)\//g)) expect(m[1]).toHaveLength(1);
    }
  });

  it('paints a real picture (day 20, "tap the yellow pot then the picture")', () => {
    for (const { plan } of plans)
      if (plan.mode === 'paint') expect(plan.picture.trim().length).toBeGreaterThan(0);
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

describe('letters by name', () => {
  it('says the letter, not its sound', () => {
    expect(fixLine("This is D! D says 'd-d'. Can you say d-d?")).toBe('This is D! Repeat after me: D!');
    expect(fixLine("This is big A. And this is small a. They both say 'a-a'.")).toBe(
      'This is big A. And this is small a. They are both A!',
    );
    expect(fixLine('Remember B? Listen to its sound: b-b, b-b, b-b!')).toBe('Remember B? Say it with me: B, B, B!');
    expect(fixLine("Say the sound of M together: 'm-m'.")).toBe('Say it together: M!');
    expect(fixLine('Which one starts with c-c?')).toBe('Which one starts with C?');
    expect(fixLine('A for apple! a-a.')).toBe('A for apple!');
    expect(fixLine('a-a, apple')).toBe('A for apple');
    expect(fixLine('b-b\u2026 ball! Now you say it!')).toBe('B for ball! Now you say it!');
    expect(fixLine('b-b-ball')).toBe('B for ball');
  });

  it('leaves no sound spellings in any Level 1 line', () => {
    for (const a of allActivities()) {
      const plan = derivePlan(a);
      const lines = [plan.question, plan.howTo, ...a.quotes.map(fixLine)];
      for (const line of lines) expect(line).not.toMatch(/\b([a-z])-\1\b|\/[a-z]\//);
    }
  });
});

describe('grammar of generated lines', () => {
  it('says plurals, feelings and actions naturally', () => {
    expect(fixLine('This is an eyes! Tap to hear more.')).toBe('These are eyes! Tap to hear more.');
    expect(fixLine('This is an angry!')).toBe('This face is angry!');
    expect(fixLine('This is a tidying toys.')).toBe('Look! Tidying toys.');
    expect(fixLine('This is a apple.')).toBe('This is an apple.');
    expect(fixLine('This is a bus!')).toBe('This is a bus!');
    expect(fixLine('This is A!')).toBe('This is A!');
  });

  it('counts with the right word form', () => {
    expect(pluralOf('horse')).toBe('horses');
    expect(pluralOf('tummy')).toBe('tummies');
    expect(pluralOf('tomato')).toBe('tomatoes');
    expect(pluralOf('fish')).toBe('fish');
    expect(pluralOf('ducks')).toBe('ducks');
    expect(singularOf('ducks')).toBe('duck');
    expect(singularOf('feet')).toBe('foot');
    expect(isPlural('bunch of grapes')).toBe(false);
    expect(isPlural('octopus')).toBe(false);
  });

  it('builds count, paint and size games with natural lines', () => {
    const base = { id: 'x', journeyDay: 1, order: 1, type: 'solo', minutes: 3, topic: 't', title: 't', what: '', steps: [], voice: 'Count!', quotes: [] };
    const count = derivePlan({ ...base, component: 'count_tap', params: { object: 'horse', total: 1 } } as never);
    expect(count.mode === 'count' && [count.ask?.say, count.ask?.after]).toEqual(['How many horses? Tap the number!', 'Yes! 1 horse!']);
    const faces = derivePlan({ ...base, component: 'count_tap', params: { object: 'happy', total: 8 } } as never);
    expect(faces.mode === 'count' && faces.ask?.say).toBe('How many happy faces? Tap the number!');
    const paint = derivePlan({ ...base, component: 'paint', params: { picture: 'apple', answerColour: 'red' } } as never);
    expect(paint.question).toBe("What colour is an apple? Let's colour it!");
    const sizes = derivePlan({ ...base, component: 'choice', params: { kind: 'sizes', subject: 'teddies' } } as never);
    expect(sizes.mode === 'rounds' && sizes.rounds[0]!.options[0]!.word).toBe('teddy');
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

  it('reads the question again once after 8 seconds of quiet, not in a loop', async () => {
    const say = jest.fn();
    await render(<RoundsView rounds={rounds} say={say} onAllDone={jest.fn()} />);
    say.mockClear();
    await act(async () => {
      jest.advanceTimersByTime(8100);
    });
    expect(say).toHaveBeenCalledWith('Tap the cat!');
    await act(async () => {
      jest.advanceTimersByTime(30000);
    });
    expect(say).toHaveBeenCalledTimes(1);
  });

  it('does not read the first question twice when the activity already read it', async () => {
    const say = jest.fn();
    await render(<RoundsView rounds={rounds} firstSaid="Tap the cat!" say={say} onAllDone={jest.fn()} />);
    expect(say).not.toHaveBeenCalled();
  });

  it('says the name of a tapped letter', async () => {
    const say = jest.fn();
    const letters = [
      {
        say: 'Find the letter B!',
        options: [
          { id: 'b', glyph: 'B' },
          { id: 'd', glyph: 'd' },
        ],
        right: ['b'],
      },
    ];
    await render(<RoundsView rounds={letters} say={say} onAllDone={jest.fn()} />);
    await fireEvent.press(screen.getByLabelText('d'));
    expect(say).toHaveBeenCalledWith('D');
    expect(say).toHaveBeenLastCalledWith('Look again.');
    await fireEvent.press(screen.getByLabelText('B'));
    expect(say).toHaveBeenCalledWith('B');
  });
});

describe('game screens', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('paint: the picture is shown, the wrong pot gets a hint, the right pot wins', async () => {
    const say = jest.fn();
    const done = jest.fn();
    await render(
      <PaintView
        picture="banana"
        pots={[
          { id: 'r', word: 'red', color: '#f00' },
          { id: 'y', word: 'yellow', color: '#ff0' },
        ]}
        answer="yellow"
        yes="Yes! A banana is yellow!"
        no="Look again. A banana is yellow!"
        say={say}
        onDone={done}
      />,
    );
    await fireEvent.press(screen.getByLabelText('banana'));
    expect(say).toHaveBeenLastCalledWith('Tap a paint pot first.');
    await fireEvent.press(screen.getByLabelText('red paint'));
    await fireEvent.press(screen.getByLabelText('banana'));
    expect(say).toHaveBeenLastCalledWith('Look again. A banana is yellow!');
    await fireEvent.press(screen.getByLabelText('yellow paint'));
    await fireEvent.press(screen.getByLabelText('banana'));
    expect(say).toHaveBeenLastCalledWith('Yes! A banana is yellow!');
    await act(async () => {
      jest.advanceTimersByTime(6000);
    });
    expect(done).toHaveBeenCalledTimes(1);
  });

  it('sort: a picture goes only into its own basket', async () => {
    const say = jest.fn();
    const done = jest.fn();
    await render(
      <SortView
        items={[{ option: { id: 'a', word: 'apple', label: 'apple' }, bin: 'fruit' }]}
        bins={[
          { id: 'fruit', word: 'basket', label: 'fruit' },
          { id: 'toys', word: 'basket', label: 'toys' },
        ]}
        say={say}
        onDone={done}
      />,
    );
    await fireEvent.press(screen.getByLabelText('apple'));
    await fireEvent.press(screen.getByLabelText('toys'));
    expect(say).toHaveBeenLastCalledWith('Look again.');
    await fireEvent.press(screen.getByLabelText('fruit'));
    await act(async () => {
      jest.advanceTimersByTime(6000);
    });
    expect(done).toHaveBeenCalledTimes(1);
  });
});
