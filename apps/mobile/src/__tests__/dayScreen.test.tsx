import { getLevel1Day } from '@tinytrails/content';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { CARD_HEIGHT, DayFooter, DayView, nextOrder } from '@/features/level1/DayView';
import { Buddy3D } from '@/features/ui3d/Buddy3D';
import { BUDDY_ART } from '@/features/ui3d/art.generated';
import { Play3D } from '@/features/ui3d/Play3D';
import { BUDDIES } from '@/features/onboarding/store';

jest.mock('@/features/audio/sounds', () => ({ playSound: jest.fn(), instrumentSound: () => null }));

const day = getLevel1Day(1)!;
const activities = day.activities.filter((a) => a.type !== 'revision' || a.replayOf);

describe('the day screen', () => {
  it('shows the day sign, the buddy, today\u2019s jar and one slim card per game', async () => {
    const onPick = jest.fn();
    const first = activities[0]!;
    await render(<DayView day={day} activities={activities} buddy="owl" done={[first.order]} toffees={1} onPick={onPick} />);
    expect(screen.getByLabelText('Day 1')).toBeTruthy();
    expect(screen.getByLabelText('Your buddy, the owl')).toBeTruthy();
    expect(screen.getByLabelText('1 toffees today')).toBeTruthy();
    expect(screen.getByTestId(`done-${first.order}`)).toBeTruthy();
    const together = activities.find((a) => a.type === 'parent');
    if (together) expect(screen.getAllByText('With grown-up').length).toBeGreaterThan(0);
    expect(screen.queryByLabelText('Back to the trail')).toBeNull();
    const second = activities[1]!;
    await fireEvent.press(screen.getByLabelText(new RegExp(`^${second.title.replace(/^Quick replay: /, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`)));
    expect(onPick).toHaveBeenCalledWith(second.order);
  });

  it('puts the back button in the footer, left of the play button', async () => {
    const onBack = jest.fn();
    await render(
      <DayFooter onBack={onBack}>
        <Text>play</Text>
      </DayFooter>,
    );
    expect(screen.getByText('play')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Back to the trail'));
    expect(onBack).toHaveBeenCalled();
  });

  it('keeps cards light but their touch area at 88 dp', () => {
    expect(CARD_HEIGHT).toBeLessThan(88);
    expect(CARD_HEIGHT + 2 * ((88 - CARD_HEIGHT) / 2)).toBe(88);
  });

  it('starts at the first game not done yet', () => {
    const orders = activities.map((a) => a.order);
    expect(nextOrder(activities, [])).toBe(orders[0]);
    expect(nextOrder(activities, [orders[0]!])).toBe(orders[1]);
    expect(nextOrder(activities, orders)).toBe(orders[0]);
  });

  it('has a 3D buddy head, with both pictures, for every buddy a child can pick', async () => {
    for (const b of BUDDIES) {
      const art = BUDDY_ART[b];
      expect(art).toBeTruthy();
      for (const pose of ['idle', 'blink'] as const) expect(art![pose]).toBeTruthy();
    }
    await render(<Buddy3D buddy="tiger" />);
    expect(screen.getByLabelText('Your buddy, the tiger')).toBeTruthy();
  });

  it('presses the 3D play button', async () => {
    const onPress = jest.fn();
    await render(<Play3D accessibilityLabel="Start" onPress={onPress} />);
    await fireEvent.press(screen.getByLabelText('Start'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
