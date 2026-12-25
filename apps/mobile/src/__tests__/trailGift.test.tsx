import { fireEvent, render, screen } from '@testing-library/react-native';
import { GIFTS } from '@/features/gifts/gifts';
import { TrailGift } from '@/features/trail/TrailGift';

describe('the gift beside a 10th day on the trail', () => {
  it('names the toy once won, and opens its day when tapped', async () => {
    const onPress = jest.fn();
    await render(<TrailGift day={20} won size={100} onPress={onPress} />);
    await fireEvent.press(screen.getByLabelText(`${GIFTS[1]!.label}, your gift from day 20`));
    expect(onPress).toHaveBeenCalledWith(20);
  });

  it('keeps the toy a surprise until its day is finished', async () => {
    await render(<TrailGift day={30} won={false} size={100} onPress={jest.fn()} />);
    expect(screen.getByLabelText('A gift waits on day 30')).toBeTruthy();
  });

  it('shows nothing on other days', async () => {
    await render(<TrailGift day={7} won={false} size={100} onPress={jest.fn()} />);
    expect(screen.queryByRole('button')).toBeNull();
  });
});
