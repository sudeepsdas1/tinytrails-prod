import { level1Outline } from '@tinytrails/content';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { Trail3D } from '@/features/trail3d/Trail3D';

jest.mock('expo-gl', () => {
  const { View } = jest.requireActual('react-native');
  return { GLView: View };
});

it('renders the 3D trail screen: day labels beside the stops, taps open a day', async () => {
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
      say={jest.fn()}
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
  expect(screen.getAllByText(/^Day \d+$/, { includeHiddenElements: true }).length).toBeGreaterThan(5);
  await fireEvent.press(screen.getByLabelText('Day 5'));
  expect(onOpen).toHaveBeenCalledWith(5);
});
