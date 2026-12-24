import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { CornerBuddy, WinBurst } from '@/features/level1/game/Buddy';
import { useGameFeel } from '@/features/level1/game/feel';
import { RoundDots } from '@/features/level1/game/GameStage';
import { HAND_FIRST_MS, HAND_IDLE_MS } from '@/features/level1/game/useHandCue';
import { RoundsView } from '@/features/level1/RoundsView';

jest.mock('@/features/audio/sounds', () => ({ playSound: jest.fn(), instrumentSound: () => null }));

const rounds = [
  {
    say: 'Tap the cat!',
    options: [
      { id: 'cat', word: 'cat' },
      { id: 'dog', word: 'dog' },
      { id: 'cow', word: 'cow' },
    ],
    right: ['cat'],
  },
  { say: 'Tap the dog!', options: [{ id: 'dog', word: 'dog' }, { id: 'cat', word: 'cat' }], right: ['dog'] },
];

describe('game feel', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    useGameFeel.getState().reset();
  });
  afterEach(() => jest.useRealTimers());

  it('shows the rounds as dots', async () => {
    await render(<RoundDots total={3} current={1} />);
    expect(screen.getByLabelText('Round 2 of 3')).toBeTruthy();
  });

  it('shows no dots for a single round', async () => {
    await render(<RoundDots total={1} current={0} />);
    expect(screen.queryByLabelText(/Round/)).toBeNull();
  });

  it('points at the answer soon after the round starts, and again after a quiet spell', async () => {
    await render(<RoundsView rounds={rounds} say={jest.fn()} onAllDone={jest.fn()} />);
    expect(screen.queryByTestId('pointer-hand')).toBeNull();
    await act(async () => {
      jest.advanceTimersByTime(HAND_FIRST_MS + 50);
    });
    expect(screen.getByTestId('pointer-hand')).toBeTruthy();
    // a touch hides it
    await fireEvent.press(screen.getByLabelText('dog'));
    expect(screen.queryByTestId('pointer-hand')).toBeNull();
    await act(async () => {
      jest.advanceTimersByTime(HAND_IDLE_MS + 50);
    });
    expect(screen.getByTestId('pointer-hand')).toBeTruthy();
  });

  it('makes the buddy puzzled on a wrong tap, cheer on a right one, and the answer glow after two misses', async () => {
    await render(<RoundsView rounds={rounds} say={jest.fn()} onAllDone={jest.fn()} />);
    expect(screen.queryByTestId('glow')).toBeNull();
    await fireEvent.press(screen.getByLabelText('dog'));
    expect(useGameFeel.getState().mood).toBe('hmm');
    expect(screen.queryByTestId('glow')).toBeNull();
    await fireEvent.press(screen.getByLabelText('cow'));
    expect(screen.getAllByTestId('glow')).toHaveLength(1);
    await fireEvent.press(screen.getByLabelText('cat'));
    expect(useGameFeel.getState().mood).toBe('cheer');
    // the next round starts fresh: no glow
    await act(async () => {
      jest.advanceTimersByTime(4100);
    });
    expect(screen.getByLabelText('Round 2 of 2')).toBeTruthy();
    expect(screen.queryByTestId('glow')).toBeNull();
  });

  it('draws the corner buddy and the win burst', async () => {
    await render(<CornerBuddy buddy="fox" />);
    await act(async () => {
      useGameFeel.getState().cheer();
      jest.advanceTimersByTime(800);
    });
    await render(<WinBurst buddy="fox" />);
    expect(screen.getByLabelText('Well done!')).toBeTruthy();
  });
});
