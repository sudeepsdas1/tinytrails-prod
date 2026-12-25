import { fireEvent, render, screen } from '@testing-library/react-native';
import { PlayTodayButton } from '@/features/nav/PlayTodayButton';

describe('the 3D play button on the trail', () => {
  it('shows the day and opens it with one tap', async () => {
    const onPress = jest.fn();
    await render(<PlayTodayButton day={5} onPress={onPress} />);
    expect(screen.getByText('Day 5')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Play day 5'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('uses the pre-rendered 3D button and its shadow', () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { PLAY_ART } = require('@/features/ui3d/art.generated') as typeof import('@/features/ui3d/art.generated');
    expect(PLAY_ART.button).toBeTruthy();
    expect(PLAY_ART.shadow).toBeTruthy();
  });
});
