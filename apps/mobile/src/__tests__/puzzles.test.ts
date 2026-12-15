import { canMove, carveMaze } from '@/components/activities/brain_game/puzzles';
import { rng } from '@/components/activities/kit/items';

describe('carveMaze', () => {
  it.each([3, 4, 5])(
    'reaches every cell of a %i by %i maze, so the star can always be reached',
    (size) => {
      const maze = carveMaze(size, rng(`seed-${size}`));
      const seen = new Set<string>(['0,0']);
      const stack: [number, number][] = [[0, 0]];
      while (stack.length) {
        const [r, c] = stack.pop() as [number, number];
        for (const [dir, dr, dc] of [
          ['up', -1, 0],
          ['down', 1, 0],
          ['left', 0, -1],
          ['right', 0, 1],
        ] as const) {
          const key = `${r + dr},${c + dc}`;
          if (canMove(maze, r, c, dir) && !seen.has(key)) {
            seen.add(key);
            stack.push([r + dr, c + dc]);
          }
        }
      }
      expect(seen.size).toBe(size * size);
      expect(seen.has(`${size - 1},${size - 1}`)).toBe(true);
    },
  );

  it('is the same maze for the same seed', () => {
    expect(carveMaze(4, rng('x'))).toEqual(carveMaze(4, rng('x')));
  });
});
