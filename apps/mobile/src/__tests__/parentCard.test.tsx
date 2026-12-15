import { render, screen, userEvent } from '@testing-library/react-native';
import { formatElapsed, ParentCardStep } from '@/features/player/ParentCardStep';

const card = {
  title: 'Find your nose',
  do: ['Point to your nose', 'Point to the child’s nose'],
  why: 'Names stick when we touch them.',
  offScreen: true,
  photoForGallery: false,
};

describe('ParentCardStep', () => {
  it('shows steps and finishes only when the grown-up taps', async () => {
    const onFinish = jest.fn();
    await render(<ParentCardStep card={card} say={() => {}} spokenText="" onFinish={onFinish} />);
    expect(screen.getByText(/1\. Point to your nose/)).toBeTruthy();
    expect(screen.getByText(/off the screen/)).toBeTruthy();
    expect(onFinish).not.toHaveBeenCalled();
    await userEvent.setup().press(screen.getByRole('button', { name: 'We did it' }));
    expect(onFinish).toHaveBeenCalledWith('done');
  });
  it('lets the grown-up choose Later', async () => {
    const onFinish = jest.fn();
    await render(<ParentCardStep card={card} say={() => {}} spokenText="" onFinish={onFinish} />);
    await userEvent.setup().press(screen.getByRole('button', { name: 'Later' }));
    expect(onFinish).toHaveBeenCalledWith('later');
  });
  it('formats the timer', () => {
    expect(formatElapsed(65)).toBe('1:05');
  });
});
