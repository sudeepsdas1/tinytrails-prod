import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Text } from '@/components/ui';
import { colors, radius, spacing, touch } from '@/theme/tokens';
import { Frame, grid } from '../kit/Frame';
import { useFeedback, useLater, useSayOnShow } from '../kit/hooks';
import { itemsOf, others, rng, shuffled, type Item } from '../kit/items';
import { num } from '../kit/params';
import { Tile } from '../kit/Tile';
import type { ActivityProps } from '../types';

const FALLBACK: Item[] = ['circle', 'star', 'heart', 'ball', 'sun', 'apple'].map((label) => ({
  label,
  image: `img/${label}.jpg`,
}));

// ---------------------------------------------------------------- mazes

interface Cell {
  right: boolean; // open to the cell on the right
  down: boolean; // open to the cell below
}

/** A perfect maze (one route between any two cells), carved with a seeded depth-first search. */
export function carveMaze(size: number, random: () => number): Cell[][] {
  const cells: Cell[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => ({ right: false, down: false })),
  );
  const seen = new Set<string>(['0,0']);
  const stack: [number, number][] = [[0, 0]];
  while (stack.length) {
    const [r, c] = stack[stack.length - 1] as [number, number];
    const next = shuffled(
      [
        [r - 1, c],
        [r + 1, c],
        [r, c - 1],
        [r, c + 1],
      ] as [number, number][],
      random,
    ).filter(
      ([nr, nc]) => nr >= 0 && nc >= 0 && nr < size && nc < size && !seen.has(`${nr},${nc}`),
    );
    const pick = next[0];
    if (!pick) {
      stack.pop();
      continue;
    }
    const [nr, nc] = pick;
    if (nr === r + 1) (cells[r] as Cell[])[c]!.down = true;
    else if (nr === r - 1) (cells[nr] as Cell[])[nc]!.down = true;
    else if (nc === c + 1) (cells[r] as Cell[])[c]!.right = true;
    else (cells[nr] as Cell[])[nc]!.right = true;
    seen.add(`${nr},${nc}`);
    stack.push([nr, nc]);
  }
  return cells;
}

export function canMove(
  maze: Cell[][],
  r: number,
  c: number,
  dir: 'up' | 'down' | 'left' | 'right',
) {
  if (dir === 'down') return Boolean(maze[r]?.[c]?.down);
  if (dir === 'right') return Boolean(maze[r]?.[c]?.right);
  if (dir === 'up') return Boolean(maze[r - 1]?.[c]?.down);
  return Boolean(maze[r]?.[c - 1]?.right);
}

const ARROWS = [
  { dir: 'up', label: 'Up', dr: -1, dc: 0 },
  { dir: 'left', label: 'Left', dr: 0, dc: -1 },
  { dir: 'right', label: 'Right', dr: 0, dc: 1 },
  { dir: 'down', label: 'Down', dr: 1, dc: 0 },
] as const;

/** Guide the explorer to the star with four arrow buttons. Walls just stop you; nothing is lost. */
export function MazeGame({ topic, say, line, onDone }: ActivityProps) {
  const rounds = Math.max(1, num(topic.params, 'rounds', 3));
  const mazes = useMemo(() => {
    const random = rng(topic.id);
    return Array.from({ length: rounds }, (_, i) => carveMaze(Math.min(3 + i, 5), random));
  }, [rounds, topic.id]);
  const [round, setRound] = useState(0);
  const [pos, setPos] = useState<[number, number]>([0, 0]);
  const [won, setWon] = useState(false);
  const { praise } = useFeedback({ say, line, topic });
  const later = useLater();
  const prompt = 'Help the explorer get to the star!';
  useSayOnShow(say, prompt);
  const maze = mazes[round];
  if (!maze) return null;
  const size = maze.length;
  const cell = Math.floor(260 / size);

  const move = (a: (typeof ARROWS)[number]) => {
    if (won || !canMove(maze, pos[0], pos[1], a.dir)) return;
    const next: [number, number] = [pos[0] + a.dr, pos[1] + a.dc];
    setPos(next);
    if (next[0] === size - 1 && next[1] === size - 1) {
      setWon(true);
      praise();
      later(() => {
        if (round + 1 >= rounds) onDone();
        else {
          setRound(round + 1);
          setPos([0, 0]);
          setWon(false);
        }
      }, 1100);
    }
  };

  return (
    <Frame caption={prompt} onReplay={() => say(prompt)}>
      <View style={[styles.maze, { width: cell * size, height: cell * size }]}>
        {maze.map((row, r) =>
          row.map((c, col) => {
            const open = (r === pos[0] && col === pos[1]) || (r === size - 1 && col === size - 1);
            return (
              <View
                key={`${r}-${col}`}
                style={[
                  styles.cell,
                  {
                    left: col * cell,
                    top: r * cell,
                    width: cell,
                    height: cell,
                    borderRightWidth: c.right || col === size - 1 ? (col === size - 1 ? 6 : 0) : 6,
                    borderBottomWidth: c.down || r === size - 1 ? (r === size - 1 ? 6 : 0) : 6,
                    borderLeftWidth: col === 0 ? 6 : 0,
                    borderTopWidth: r === 0 ? 6 : 0,
                  },
                ]}
              >
                {open ? (
                  <View
                    style={[
                      styles.token,
                      r === pos[0] && col === pos[1] ? styles.player : styles.goal,
                    ]}
                  />
                ) : null}
              </View>
            );
          }),
        )}
      </View>
      <View style={styles.pad}>
        {ARROWS.map((a) => (
          <Button key={a.dir} label={a.label} variant="secondary" onPress={() => move(a)} />
        ))}
      </View>
      <Button label="Skip" variant="ghost" onPress={() => onDone()} />
    </Frame>
  );
}

// -------------------------------------------------- spot the difference

/** Two rows of pictures that look the same except for a few. Tap the changed ones in the lower row. */
export function SpotDifferences({
  topic,
  say,
  line,
  onDone,
  differences,
}: ActivityProps & { differences: number }) {
  const rounds = Math.max(1, num(topic.params, 'rounds', 3));
  const pool = useMemo(() => {
    const items = itemsOf(topic);
    return [...items, ...FALLBACK.filter((f) => !items.some((i) => i.label === f.label))];
  }, [topic]);
  const plan = useMemo(() => {
    const random = rng(topic.id);
    return Array.from({ length: rounds }, () => {
      const top = shuffled(pool, random).slice(0, 4);
      const spare = shuffled(
        pool.filter((p) => !top.some((t) => t.label === p.label)),
        random,
      );
      const changed = new Set(shuffled([0, 1, 2, 3], random).slice(0, Math.min(differences, 3)));
      let used = 0;
      const bottom = top.map((t, i) => (changed.has(i) ? ((spare[used++] ?? t) as Item) : t));
      return { top, bottom, changed };
    });
  }, [pool, rounds, differences, topic.id]);
  const [round, setRound] = useState(0);
  const [found, setFound] = useState<number[]>([]);
  const [wrong, setWrong] = useState<Record<number, number>>({});
  const { praise, retry } = useFeedback({ say, line, topic });
  const later = useLater();
  const cur = plan[round];
  const prompt = `Find ${differences} that are different.`;
  useSayOnShow(say, prompt);
  if (!cur) return null;

  const tap = (i: number) => {
    if (found.includes(i)) return;
    if (!cur.changed.has(i)) {
      retry();
      setWrong((w) => ({ ...w, [i]: (w[i] ?? 0) + 1 }));
      return;
    }
    const next = [...found, i];
    setFound(next);
    if (next.length >= cur.changed.size) {
      praise();
      later(() => {
        if (round + 1 >= rounds) onDone();
        else {
          setRound(round + 1);
          setFound([]);
        }
      }, 1100);
    }
  };

  return (
    <Frame caption={prompt} onReplay={() => say(prompt)}>
      <View style={grid.wrap}>
        {cur.top.map((t, i) => (
          <Tile key={`t-${round}-${i}`} item={t} size={90} />
        ))}
      </View>
      <View style={grid.wrap}>
        {cur.bottom.map((t, i) => (
          <Tile
            key={`b-${round}-${i}`}
            item={t}
            size={90}
            state={found.includes(i) ? 'right' : 'idle'}
            wrongTick={wrong[i] ?? 0}
            onPress={() => tap(i)}
          />
        ))}
      </View>
      <Text variant="caption" center>
        Found {found.length} of {cur.changed.size}
      </Text>
      <Button label="Skip" variant="ghost" onPress={() => onDone()} />
    </Frame>
  );
}

// ------------------------------------------------------------- riddles

/** "I'm thinking of a ..." Find the picture that matches the word. */
export function RiddleGame({ topic, say, line, onDone }: ActivityProps) {
  const rounds = Math.max(1, num(topic.params, 'rounds', 3));
  const pool = useMemo(() => {
    const items = itemsOf(topic);
    return items.length >= 3
      ? items
      : [...items, ...FALLBACK.filter((f) => !items.some((i) => i.label === f.label))];
  }, [topic]);
  const plan = useMemo(() => {
    const random = rng(topic.id);
    const targets = shuffled(pool, random);
    return Array.from({ length: rounds }, (_, i) => {
      const answer = targets[i % targets.length] as Item;
      return {
        answer,
        options: shuffled([answer, ...others(pool, answer.label, 2, random)], random),
      };
    });
  }, [pool, rounds, topic.id]);
  const [round, setRound] = useState(0);
  const [found, setFound] = useState(false);
  const [wrong, setWrong] = useState<Record<string, number>>({});
  const { praise, retry } = useFeedback({ say, line, topic });
  const later = useLater();
  const cur = plan[round];
  const prompt = cur ? `I'm thinking of the ${cur.answer.label}. Can you find it?` : '';
  useSayOnShow(say, prompt);
  if (!cur) return null;
  return (
    <Frame caption={prompt} onReplay={() => say(prompt)}>
      <View style={grid.wrap}>
        {cur.options.map((o) => (
          <Tile
            key={`${round}-${o.label}`}
            item={o}
            size={120}
            wrongTick={wrong[o.label] ?? 0}
            state={found && o.label === cur.answer.label ? 'right' : 'idle'}
            onPress={() => {
              if (found) return;
              if (o.label !== cur.answer.label) {
                retry();
                setWrong((w) => ({ ...w, [o.label]: (w[o.label] ?? 0) + 1 }));
                return;
              }
              setFound(true);
              praise();
              later(() => {
                if (round + 1 >= rounds) onDone();
                else {
                  setRound(round + 1);
                  setFound(false);
                }
              }, 1100);
            }}
          />
        ))}
      </View>
      <Button label="Skip" variant="ghost" onPress={() => onDone()} />
    </Frame>
  );
}

const styles = StyleSheet.create({
  maze: { alignSelf: 'center', backgroundColor: colors.surface, borderRadius: radius.md },
  cell: {
    position: 'absolute',
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  token: {
    width: '55%',
    height: '55%',
    borderRadius: radius.pill,
    borderWidth: 4,
    borderColor: colors.ink,
  },
  player: { backgroundColor: colors.primary },
  goal: { backgroundColor: colors.yellow },
  pad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    justifyContent: 'center',
    minHeight: touch.child,
  },
});
