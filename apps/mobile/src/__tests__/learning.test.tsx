import { ART_SOURCES } from '@tinytrails/art';
import { level1Months, level1Skills } from '@tinytrails/content';
import { fireEvent, render, screen } from '@testing-library/react-native';
import Learn from '@/app/(onboarding)/learn';
import { GIFT_ART } from '@/features/gifts/art.generated';
import { LearningProgressView, LearningSummaryCard } from '@/features/learning/LearningProgressView';
import { selectTries, usePracticeStore } from '@/features/learning/practice';
import { learningProgress, summarySentence } from '@/features/learning/progress';
import { useGameFeel } from '@/features/level1/game/feel';
import { useOnboarding } from '@/features/onboarding/store';
import { letterRuns, monthPlans, monthState, trimNotes, yearGoals } from '@/features/syllabus/syllabus';
import { SyllabusPreview, SyllabusView } from '@/features/syllabus/SyllabusView';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush, back: jest.fn() }) }));

const upTo = (n: number) => (d: number) => d <= n;
const activityFor = (itemId: string) => Object.entries(level1Skills.practice).find(([, ids]) => ids.includes(itemId))![0];
const areaOf = (p: ReturnType<typeof learningProgress>, id: string) => p.areas.find((a) => a.area.id === id)!;

beforeEach(() => {
  mockPush.mockClear();
  usePracticeStore.setState({ tries: {} });
});

describe('learning progress', () => {
  it('starts with nothing learned and the first items coming next', () => {
    const p = learningProgress(level1Skills, () => false, []);
    expect(p.learnedCount).toBe(0);
    expect(p.totalCount).toBe(level1Skills.areas.reduce((n, a) => n + a.items.length, 0));
    expect(areaOf(p, 'letters').next?.label).toBe('A');
    expect(summarySentence('Mia', p)).toBe('Mia is just starting the trail. The first new things come on day 1.');
  });

  it('counts an item as learned once its teaching day is finished', () => {
    const p = learningProgress(level1Skills, upTo(10), []);
    const expected = (id: string) => level1Skills.areas.find((a) => a.id === id)!.items.filter((i) => i.day <= 10).length;
    expect(areaOf(p, 'letters').learned).toHaveLength(expected('letters'));
    expect(areaOf(p, 'colours').learned.map((i) => i.label)).toEqual(['red', 'blue']);
    expect(areaOf(p, 'numbers').learned.map((i) => i.label)).toEqual(['1', '2']);
    expect(summarySentence('Mia', p)).toBe(`Mia has met ${expected('letters')} letters, the numbers 1 to 2, 2 colours and 1 shape so far.`);
    expect(areaOf(p, 'letters').share).toBeCloseTo(expected('letters') / 26);
  });

  it('calls an item practised well when its last two tries had at most one wrong tap', () => {
    const a = activityFor('letters:A');
    const well = learningProgress(level1Skills, upTo(1), [
      { a, m: 3 },
      { a, m: 0 },
      { a, m: 1 },
    ]);
    expect(areaOf(well, 'letters').well.map((i) => i.id)).toContain('letters:A');
    const again = learningProgress(level1Skills, upTo(1), [
      { a, m: 0 },
      { a, m: 2 },
    ]);
    expect(areaOf(again, 'letters').again.map((i) => i.id)).toContain('letters:A');
    const once = learningProgress(level1Skills, upTo(1), [{ a, m: 0 }]);
    expect(areaOf(once, 'letters').well).toHaveLength(0);
    expect(areaOf(once, 'letters').again).toHaveLength(0);
    // Tries of an item not yet taught do not count.
    const early = learningProgress(level1Skills, () => false, [
      { a, m: 0 },
      { a, m: 0 },
    ]);
    expect(early.wellCount).toBe(0);
  });

  it('keeps tries per child with whole, non-negative wrong taps', () => {
    const { record } = usePracticeStore.getState();
    record('kid1', 'x', -2);
    record('kid1', 'y', 1.6);
    record('kid2', 'z', 0);
    expect(selectTries('kid1')(usePracticeStore.getState())).toEqual([
      { a: 'x', m: 0 },
      { a: 'y', m: 2 },
    ]);
    expect(selectTries(undefined)(usePracticeStore.getState())).toBe(selectTries('nobody')(usePracticeStore.getState()));
  });

  it('counts wrong taps in a game and clears them for the next', () => {
    const feel = useGameFeel.getState();
    feel.reset();
    feel.hmm();
    feel.hmm();
    expect(useGameFeel.getState().misses).toBe(2);
    useGameFeel.getState().reset();
    expect(useGameFeel.getState().misses).toBe(0);
  });

  it('shows the journey, the areas and a gentle practise-again tip', async () => {
    const a = activityFor('letters:A');
    usePracticeStore.getState().record('kid1', a, 2);
    usePracticeStore.getState().record('kid1', a, 1);
    const onSyllabus = jest.fn();
    await render(<LearningProgressView name="Mia" childId="kid1" isDone={upTo(10)} daysDone={10} nextDay={11} onSyllabus={onSyllabus} />);
    expect(screen.getByText('Day 11 of 360')).toBeTruthy();
    for (const area of level1Skills.areas) expect(screen.getByTestId(`area-${area.id}`)).toBeTruthy();
    expect(screen.getByText('Practise again: the letter A')).toBeTruthy();
    expect(screen.queryByText(/wrong answer|failed|bad/i)).toBeNull();
    await fireEvent.press(screen.getByText('See the full syllabus'));
    expect(onSyllabus).toHaveBeenCalled();
  });

  it('puts a small summary on the end of a day', async () => {
    const onOpen = jest.fn();
    await render(<LearningSummaryCard childId="kid1" isDone={upTo(10)} onOpen={onOpen} />);
    expect(screen.getByTestId('learning-summary')).toBeTruthy();
    expect(screen.getByText('2/11')).toBeTruthy();
    await fireEvent.press(screen.getByText('Learning progress (grown-ups)'));
    expect(onOpen).toHaveBeenCalled();
  });
});

describe('syllabus', () => {
  it('shortens letter runs and trims notes', () => {
    expect(letterRuns('A, B, C, D, E, F, G, H (letter, sound and a word)')).toBe('A to H');
    expect(letterRuns('Y, Z, A, B, C, D, E, F (first sounds in words)')).toBe('Y, Z, A to F');
    expect(letterRuns('U, V, W, X, Y, Z, A, B')).toBe('U to Z, A, B');
    expect(trimNotes("11 to 13 (counting aloud past 10 with 'ten and some more'); more and less")).toBe('11 to 13, more and less');
  });

  it('plans twelve months from the curriculum, three or four goals each', () => {
    const plans = monthPlans();
    expect(plans.map((p) => p.theme)).toEqual(level1Months.map((m) => m.theme));
    expect(plans[0]!.goals).toEqual(['Letters A to H', 'Numbers 1 to 3', 'New colours: red, blue and yellow', 'New shape: circle']);
    for (const p of plans) {
      expect(p.goals.length).toBeGreaterThanOrEqual(3);
      expect(p.goals.length).toBeLessThanOrEqual(4);
      expect(ART_SOURCES[p.picture]).toBeDefined();
      expect(p.toyId && GIFT_ART[p.toyId]).toBeTruthy();
      expect(p.rows.map((r) => r.label)).toEqual(['Letters', 'Numbers', 'Colours', 'Shapes', 'Size and position', 'Matching']);
    }
  });

  it('counts the year from the skills map', () => {
    expect(yearGoals()).toEqual([
      { big: '26', label: 'letters and their sounds' },
      { big: '1 to 20', label: 'counting' },
      { big: '11', label: 'colours' },
      { big: '8', label: 'shapes' },
      { big: '9', label: 'size and position words' },
      { big: String(level1Skills.areas.find((a) => a.id === 'words')!.items.length), label: 'theme words' },
    ]);
  });

  it('ticks finished months and highlights the one being played', () => {
    const [m1, m2, m3] = monthPlans();
    expect(monthState(m1!, upTo(30), 31)).toBe('done');
    expect(monthState(m2!, upTo(30), 31)).toBe('now');
    expect(monthState(m3!, upTo(30), 31)).toBe('later');
    // A month with one day skipped is not finished yet.
    expect(monthState(m1!, (d) => d <= 30 && d !== 12, 12)).toBe('now');
  });

  it('shows the full syllabus with progress', async () => {
    await render(<SyllabusView name="Mia" isDone={upTo(30)} nextDay={31} />);
    expect(screen.getByText('Mia is on day 31, in month 2: Pets and farm animals.')).toBeTruthy();
    expect(screen.getByTestId('month-1-done')).toBeTruthy();
    expect(screen.getByTestId('month-2-now')).toBeTruthy();
    expect(screen.queryByTestId('month-3-now')).toBeNull();
    expect(screen.getByTestId('year-goals')).toBeTruthy();
    expect(screen.getByText('Golden gift on day 30: a brown teddy bear')).toBeTruthy();
  });

  it('previews the year during sign-up and moves on', async () => {
    await render(<SyllabusPreview name="Mia" />);
    for (let m = 1; m <= 12; m += 1) expect(screen.getByTestId(`month-${m}`)).toBeTruthy();
    expect(screen.getByText('In one year, Mia will meet')).toBeTruthy();
  });

  it('is the onboarding step after the child, with the child name', async () => {
    useOnboarding.getState().update({ childName: 'Arjun' });
    await render(<Learn />);
    expect(screen.getByText('What Arjun will learn')).toBeTruthy();
    await fireEvent.press(screen.getByText('See the full syllabus'));
    expect(mockPush).toHaveBeenCalledWith('/syllabus');
    await fireEvent.press(screen.getByText('Continue'));
    expect(mockPush).toHaveBeenCalledWith('/about-you');
  });
});
