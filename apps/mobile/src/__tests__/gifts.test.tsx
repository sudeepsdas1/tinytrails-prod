import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { giftForDay, giftLine } from '@/features/gifts/gifts';
import { useGiftStore } from '@/features/gifts/store';
import { Unboxing } from '@/features/gifts/Unboxing';

jest.setTimeout(30000);

describe('opening a gift', () => {
  it('opens after three taps, says what the gift is, and lands it on the shelf', async () => {
    jest.useFakeTimers();
    const gift = giftForDay(40)!;
    const say = jest.fn();
    const onOpened = jest.fn();
    const onDone = jest.fn();
    await render(<Unboxing gift={gift} say={say} doneLabel="Done" onOpened={onOpened} onDone={onDone} />);
    await act(async () => {
      jest.advanceTimersByTime(1500);
    });
    const box = screen.getByLabelText('A present. Tap the box to open it.');
    fireEvent.press(box);
    fireEvent.press(box);
    expect(onOpened).not.toHaveBeenCalled();
    fireEvent.press(box);
    await act(async () => {
      jest.advanceTimersByTime(6000);
    });
    expect(onOpened).toHaveBeenCalledTimes(1);
    expect(say).toHaveBeenCalledWith(giftLine(gift));
    expect(screen.getByText('Wooden blocks')).toBeTruthy();
    fireEvent.press(screen.getByText('Done'));
    expect(onDone).toHaveBeenCalledTimes(1);
    jest.useRealTimers();
  });

  it('remembers opened gifts per child', () => {
    useGiftStore.getState().open('a', 20);
    useGiftStore.getState().open('a', 10);
    useGiftStore.getState().open('a', 20);
    expect(useGiftStore.getState().opened.a).toEqual([10, 20]);
    expect(useGiftStore.getState().opened.b).toBeUndefined();
  });
});
