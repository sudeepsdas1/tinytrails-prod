import { level1Outline } from '@tinytrails/content';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { Trail3D } from '@/features/trail3d/Trail3D';

jest.mock('expo-gl', () => {
  const { View } = jest.requireActual('react-native');
  return { GLView: View };
});

it('renders the 3D trail screen: bold numbers on the stones, taps open a day', async () => {
  const onOpen = jest.fn();
  await render(
    <Trail3D
      outline={level1Outline}
      themes={{ 1: 'My body' }}
      buddy="fox"
      childId="kid"
      nextDay={4}
      isDone={(d) => d < 4}
      isOpen={() => true}
      header={<Text>Hello</Text>}
      onOpen={onOpen}
      onLocked={jest.fn()}
      onFail={jest.fn()}
    />,
  );
  const root = screen.getByTestId('trail3d');
  await act(async () => {
    root.props.onLayout({ nativeEvent: { layout: { width: 400, height: 800 } } });
  });
  expect(screen.getByLabelText('Day 3, done')).toBeTruthy();
  // Only the number on each stone: no "Day N" chips, no month signs.
  expect(screen.getAllByText(/^\d+$/).length).toBeGreaterThan(5);
  expect(screen.queryByText(/^Day \d+$/)).toBeNull();
  expect(screen.queryByText(/^Month /)).toBeNull();
  await fireEvent.press(screen.getByLabelText('Day 5'));
  expect(onOpen).toHaveBeenCalledWith(5);
});

it('shows the gift beside every 10th stone (its outline until won), and a tap on it opens that day once', async () => {
  const onOpen = jest.fn();
  const props = {
    outline: level1Outline,
    themes: { 1: 'My body' },
    buddy: 'fox',
    childId: 'kid',
    nextDay: 4,
    isOpen: () => true,
    onOpen,
    onLocked: jest.fn(),
    onFail: jest.fn(),
  };
  const { rerender } = await render(<Trail3D {...props} isDone={(d) => d < 4} />);
  await fireEvent.press(screen.getByLabelText('A gift waits on day 10'));
  expect(onOpen).toHaveBeenCalledWith(10);
  // A second tap while the day opens is ignored.
  await fireEvent.press(screen.getByLabelText('Day 5'));
  expect(onOpen).toHaveBeenCalledTimes(1);
  await rerender(<Trail3D {...props} isDone={(d) => d <= 10} nextDay={11} />);
  expect(screen.getByLabelText(/your gift from day 10$/)).toBeTruthy();
});
