import { act, render, screen } from '@testing-library/react-native';
import { GoldenFinish } from '@/features/level1/GoldenFinish';
import { ALL_DONE } from '@/features/level1/howto';
import { ToffeeJar } from '@/features/level1/ToffeeJar';
import { EVERYDAY_COLOURS, JAR_MAX, TOFFEE_SPIN, TOFFEE_STILL, jarArt, randomToffeeColour } from '@/features/rewards/art';
import { FLIGHT, ToffeeFlight, arcPoints } from '@/features/rewards/ToffeeFlight';

// Rendering with fake timers can be slow when the whole suite runs in parallel.
jest.setTimeout(30000);

describe('3D toffee rewards', () => {
  it('has a still and a spin for every toffee colour, and a jar for 0 to 9 toffees', () => {
    for (const c of [...EVERYDAY_COLOURS, 'gold' as const]) {
      expect(TOFFEE_STILL[c]).toBeTruthy();
      expect(TOFFEE_SPIN[c]).toBeTruthy();
    }
    expect(JAR_MAX).toBe(9);
    expect(jarArt(-2)).toBe(jarArt(0));
    expect(jarArt(25)).toBe(jarArt(9));
    expect(jarArt(4)).not.toBe(jarArt(5));
  });

  it('picks everyday colours only (gold is kept for the end of the day)', () => {
    expect(randomToffeeColour(() => 0)).toBe('strawberry');
    expect(randomToffeeColour(() => 0.5)).toBe('mango');
    expect(randomToffeeColour(() => 0.999)).toBe('mint');
  });

  it('flies in an arc that starts and ends at the right places and rises above both', () => {
    const pts = arcPoints({ x: 200, y: 600 }, { x: 340, y: 40 }, 160);
    expect(pts[0]).toEqual({ x: 200, y: 600 });
    expect(pts[pts.length - 1]).toEqual({ x: 340, y: 40 });
    expect(Math.min(...pts.map((p) => p.y))).toBeLessThan(40);
  });

  it('shows how many toffees are in the jar', async () => {
    await render(<ToffeeJar count={3} size={50} />);
    expect(screen.getByLabelText('3 toffees')).toBeTruthy();
    expect(screen.getByText('3')).toBeTruthy();
  });

  it('lands the toffee and says so', async () => {
    jest.useFakeTimers();
    const onLanded = jest.fn();
    await render(
      <ToffeeFlight from={{ x: 100, y: 400 }} to={{ x: 300, y: 20 }} colour="mint" size={120} endSize={30} onLanded={onLanded} />,
    );
    await act(async () => {
      jest.advanceTimersByTime(FLIGHT.pop + FLIGHT.hold + FLIGHT.fly + 1500);
    });
    expect(onLanded).toHaveBeenCalledTimes(1);
    jest.useRealTimers();
  });

  it('ends the day with the jar on its own in the middle: no "+N" and no extra line under it', async () => {
    await render(<GoldenFinish toffees={7} played />);
    expect(screen.getByText(ALL_DONE)).toBeTruthy();
    expect(screen.getByLabelText('8 toffees today')).toBeTruthy();
    expect(screen.queryByText('+8')).toBeNull();
    expect(screen.queryByText(/golden toffee/i)).toBeNull();
  });
});
