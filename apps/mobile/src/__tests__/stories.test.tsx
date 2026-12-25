import { getStoryItem, storyItems } from '@tinytrails/content';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { STORY_ART } from '@/features/stories/art.generated';
import { readingSeconds } from '@/features/stories/narrator';
import { buddyInScene, comingSoonCount, playableItems, sceneEffect, sceneLines } from '@/features/stories/staging';
import { choiceOrder, sceneSeconds, StoryPlayer } from '@/features/stories/StoryPlayer';
import { StoryShelf } from '@/features/stories/StoryShelf';
import { storyListens, storyToffees, useStoryStore } from '@/features/stories/store';
import { StoryEntryButton } from '@/features/stories/TrailButtons';

jest.mock('@/features/audio/sounds', () => ({ playSound: jest.fn(), instrumentSound: () => null }));
jest.mock('@/features/stories/music', () => ({ playTune: jest.fn(), pauseTune: jest.fn(), stopTune: jest.fn() }));
jest.mock('@/features/stories/song', () => ({ playSong: jest.fn(), pauseSong: jest.fn(), stopSong: jest.fn(), songTime: () => null }));
const mockSay = jest.fn();
const mockSayNow = jest.fn();
jest.mock('@/features/voice/useVoice', () => ({ useVoice: () => ({ say: mockSay, sayNow: mockSayNow }) }));
const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush, back: jest.fn() }) }));
jest.mock('@/features/profiles/hooks', () => ({ useActiveChild: () => ({ active: { id: 'kid1', buddy: 'bunny', first_name: 'Mia' } }) }));

const SAMPLES = ['rhyme-twinkle', 'story-lion-mouse', 'rhyme-sugar-secret'];

describe('stories and rhymes: content and pictures', () => {
  it('has pictures for every scene and answer of the three sample items', () => {
    const ids = playableItems().map((e) => e.item.id);
    expect(ids.sort()).toEqual([...SAMPLES].sort());
    for (const id of SAMPLES) {
      const item = getStoryItem(id)!;
      expect(STORY_ART[id]!.scenes).toHaveLength(item.scenes.length);
      for (const c of item.question.choices) expect(STORY_ART[id]!.choices[c]).toBeDefined();
    }
    expect(comingSoonCount()).toBe(storyItems.length - SAMPLES.length);
  });

  it('keeps the words exactly as written in the library', () => {
    const twinkle = getStoryItem('rhyme-twinkle')!;
    expect(sceneLines(twinkle).flat()).toEqual(twinkle.lines);
  });

  it('stages the buddy and the moving touches only where the scene asks for them', () => {
    expect(buddyInScene('rhyme-twinkle', 1)).toBe(true);
    expect(buddyInScene('rhyme-twinkle', 2)).toBe(false);
    expect(sceneEffect('story-lion-mouse', 1)).toBe('zzz');
    expect(sceneEffect('story-lion-mouse', 2)).toBeNull();
  });

  it('gives an unrecorded line a calm reading time', () => {
    expect(readingSeconds('Hi.')).toBe(2.5);
    expect(readingSeconds('A big lion was sleeping under a tree.')).toBeGreaterThan(3.5);
    expect(sceneSeconds([], 3)).toBe(3);
  });

  it('mixes the answer pictures so the answer is not always first', () => {
    const firsts = SAMPLES.flatMap((id) => [0, 1].map((r) => choiceOrder(getStoryItem(id)!, r)[0]));
    expect(new Set(firsts).size).toBeGreaterThan(2);
    for (const id of SAMPLES) {
      const item = getStoryItem(id)!;
      expect([...choiceOrder(item, 3)].sort()).toEqual([...item.question.choices].sort());
    }
  });
});

describe('stories and rhymes: stars and toffees', () => {
  beforeEach(() => useStoryStore.getState().reset('kid1'));

  it('gives one toffee per item, the first time its question is answered', () => {
    const s = useStoryStore.getState();
    expect(s.answer('kid1', 'rhyme-twinkle')).toBe(true);
    expect(useStoryStore.getState().answer('kid1', 'rhyme-twinkle')).toBe(false);
    expect(storyToffees(useStoryStore.getState().records.kid1!)).toBe(1);
  });

  it('counts the stories and rhymes heard to the end, for the Story and Rhyme stars', () => {
    useStoryStore.getState().finish('kid1', 'rhyme-twinkle');
    expect(storyListens(useStoryStore.getState().records.kid1!)).toEqual({ storiesHeard: 0, rhymesHeard: 1 });
    useStoryStore.getState().finish('kid1', 'story-lion-mouse');
    expect(storyListens(useStoryStore.getState().records.kid1!)).toEqual({ storiesHeard: 1, rhymesHeard: 1 });
  });
});

describe('stories and rhymes: screens', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockSay.mockClear();
    mockSayNow.mockClear();
    mockPush.mockClear();
    useStoryStore.getState().reset('kid1');
  });
  afterEach(() => jest.useRealTimers());

  it('plays a rhyme picture by picture, asks the question, and celebrates the right answer', async () => {
    const item = getStoryItem('rhyme-twinkle')!;
    const onFinished = jest.fn();
    const onAnswered = jest.fn(() => true);
    await render(<StoryPlayer item={item} art={STORY_ART[item.id]!} buddy="bunny" onBack={jest.fn()} onFinished={onFinished} onAnswered={onAnswered} />);
    expect(screen.getByLabelText('Picture 1 of 6')).toBeTruthy();
    expect(screen.getByTestId('story-buddy')).toBeTruthy();
    expect(screen.getByText(/Sing it together/)).toBeTruthy();
    // pausing holds the picture
    await fireEvent.press(screen.getByTestId('story-pause'));
    await act(async () => {
      jest.advanceTimersByTime(20000);
    });
    expect(screen.getByLabelText('Picture 1 of 6')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('story-pause'));
    await act(async () => {
      jest.advanceTimersByTime(8000);
    });
    expect(screen.getByLabelText('Picture 2 of 6')).toBeTruthy();
    for (let i = 0; i < 12; i++)
      await act(async () => {
        jest.advanceTimersByTime(5000);
      });
    expect(onFinished).toHaveBeenCalledTimes(1);
    expect(mockSayNow).toHaveBeenCalledWith('Where is the star?');
    await fireEvent.press(screen.getByTestId('choice-tree'));
    await fireEvent.press(screen.getByTestId('choice-tree'));
    expect(screen.getByTestId('glow')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('choice-sky'));
    expect(onAnswered).toHaveBeenCalledTimes(1);
    await act(async () => {
      jest.advanceTimersByTime(800);
    });
    expect(screen.getByTestId('story-toffee')).toBeTruthy();
    await act(async () => {
      jest.advanceTimersByTime(2000);
    });
    expect(screen.getByTestId('story-again')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('story-again'));
    expect(screen.getByLabelText('Picture 1 of 6')).toBeTruthy();
    // the first test loads the whole player cold, which is slow on an old laptop
  }, 20000);

  it('shows the sample items on the shelf, with a star once heard', async () => {
    useStoryStore.getState().finish('kid1', 'story-lion-mouse');
    await render(<StoryShelf />);
    for (const id of SAMPLES) expect(screen.getByTestId(`shelf-${id}`)).toBeTruthy();
    expect(screen.getByTestId('shelf-star-story-lion-mouse')).toBeTruthy();
    expect(screen.queryByTestId('shelf-star-rhyme-twinkle')).toBeNull();
    await fireEvent.press(screen.getByTestId('shelf-rhyme-twinkle'));
    expect(mockPush).toHaveBeenCalledWith('/stories/rhyme-twinkle');
  });

  it('opens the shelf from the story tree on the trail', async () => {
    const open = jest.fn();
    await render(<StoryEntryButton onPress={open} />);
    await fireEvent.press(screen.getByLabelText('Stories and rhymes'));
    expect(open).toHaveBeenCalled();
  });
});
