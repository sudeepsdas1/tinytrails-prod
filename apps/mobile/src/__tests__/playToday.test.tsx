import { hasIllustration } from '@tinytrails/art';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { PlayTodayButton } from '@/features/nav/PlayTodayButton';

describe('the blue play button on the trail', () => {
  it('shows the day and opens it with one tap', async () => {
    const onPress = jest.fn();
    await render(<PlayTodayButton day={5} onPress={onPress} />);
    expect(screen.getByText('Day 5')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Play day 5'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('uses a drawn blue play icon', () => {
    expect(hasIllustration('play_blue')).toBe(true);
  });
});
