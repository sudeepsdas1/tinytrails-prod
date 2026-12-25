import { fireEvent, render, screen } from '@testing-library/react-native';
import { useMute } from '@/features/audio/mute';
import { MuteButton, QuestionBar } from '@/features/level1/Controls';
import { CornerBuddy } from '@/features/level1/game/Buddy';

jest.mock('@/features/audio/sounds', () => ({ playSound: jest.fn(), instrumentSound: () => null }));
jest.mock('@/features/stories/music', () => ({ pauseTune: jest.fn(), playTune: jest.fn(), stopTune: jest.fn() }));

describe('the sound switch', () => {
  beforeEach(() => useMute.setState({ muted: false }));

  it('turns every sound off and on, and shows which', async () => {
    const { pauseTune } = jest.requireMock<{ pauseTune: jest.Mock }>('@/features/stories/music');
    await render(<MuteButton />);
    const on = screen.getByTestId('sound-toggle');
    expect(on.props.accessibilityState).toMatchObject({ checked: true });
    expect(screen.getByLabelText('Sound is on')).toBeTruthy();
    await fireEvent.press(on);
    expect(useMute.getState().muted).toBe(true);
    expect(pauseTune).toHaveBeenCalled();
    expect(screen.getByLabelText('Sound is off')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('sound-toggle'));
    expect(useMute.getState().muted).toBe(false);
  });

  it('sits in the question bar, which says the question again when tapped', async () => {
    const onRepeat = jest.fn();
    await render(<QuestionBar question="Tap the cat!" howTo="Tap it." onRepeat={onRepeat} />);
    expect(screen.getByTestId('sound-toggle')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Tap the cat! Say it again'));
    expect(onRepeat).toHaveBeenCalledTimes(1);
  });

  it('lets the buddy say the instruction again', async () => {
    const onPress = jest.fn();
    await render(<CornerBuddy buddy="fox" onPress={onPress} />);
    await fireEvent.press(screen.getByTestId('buddy-repeat'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('keeps a buddy without a tap action out of the way', async () => {
    await render(<CornerBuddy buddy="fox" />);
    expect(screen.queryByTestId('buddy-repeat')).toBeNull();
  });
});
