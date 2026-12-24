import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { ActivityHeader } from '@/features/level1/ActivityHeader';

describe('activity header', () => {
  it('shows the day sign, one stone per game and the jar', async () => {
    await render(<ActivityHeader day={40} orders={[1, 2, 3, 4]} done={[1, 3]} current={2} currentDone={false} jar={<Text>jar</Text>} />);
    expect(screen.getByLabelText('Day 40')).toBeTruthy();
    expect(screen.getByText('40')).toBeTruthy();
    expect(screen.getByLabelText('Game 2 of 4')).toBeTruthy();
    expect(screen.getByTestId('stone-1-done')).toBeTruthy();
    expect(screen.getByTestId('stone-2-todo-current')).toBeTruthy();
    expect(screen.getByTestId('stone-3-done')).toBeTruthy();
    expect(screen.getByTestId('stone-4-todo')).toBeTruthy();
    expect(screen.getByText('jar')).toBeTruthy();
  });

  it('puts the star on the current stone only when its game is done', async () => {
    // the saved progress already lists the current game, but its star waits for the toffee to land
    const { rerender } = await render(
      <ActivityHeader day={3} orders={[1, 2]} done={[1, 2]} current={2} currentDone={false} jar={null} />,
    );
    expect(screen.getByTestId('stone-2-todo-current')).toBeTruthy();
    await rerender(<ActivityHeader day={3} orders={[1, 2]} done={[1, 2]} current={2} currentDone jar={null} />);
    expect(screen.getByTestId('stone-2-done-current')).toBeTruthy();
  });
});
