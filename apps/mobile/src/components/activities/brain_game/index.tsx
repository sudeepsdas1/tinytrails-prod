import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Button } from '@/components/ui';
import { DragSort } from '../drag_sort';
import { Jigsaw } from '../jigsaw';
import { Frame, grid } from '../kit/Frame';
import { useFeedback, useLater, useSayOnShow } from '../kit/hooks';
import { itemsOf, others, rng, shuffled, type Item } from '../kit/items';
import { MatchBoard } from '../kit/MatchBoard';
import { num, str } from '../kit/params';
import { Tile } from '../kit/Tile';
import { MemoryPairs } from '../memory_pairs';
import { PatternNext } from '../pattern';
import type { ActivityProps } from '../types';
import { MazeGame, RiddleGame, SpotDifferences } from './puzzles';

/**
 * Picks the short game that fits `miniGame`. Mazes, riddles and spot-the-difference are in
 * puzzles.tsx; the games with no special build fall back to odd-one-out.
 */
export function BrainGame(props: ActivityProps) {
  const mini = str(props.topic.params, 'miniGame').toLowerCase();
  const digits = (mini.match(/\d+/g) ?? []).map(Number);
  if (mini.includes('maze')) return <MazeGame {...props} />;
  if (mini.includes('riddle')) return <RiddleGame {...props} />;
  if (mini.includes('differen')) return <SpotDifferences {...props} differences={digits[0] ?? 2} />;
  if (mini.includes('memory')) return <MemoryPairs {...props} pairs={digits[0] ?? 4} />;
  if (mini.includes('sorting')) return <DragSort {...props} />;
  if (mini.includes('shadow') || mini.includes('matching'))
    return <MatchBoard {...props} count={4} />;
  if (mini.includes('piece') || mini.includes('puzzle'))
    return <Jigsaw {...props} pieces={digits[0] ?? 6} />;
  if (
    mini.includes('pattern') ||
    mini.includes('order') ||
    mini.includes('what_will') ||
    mini.includes('arrow')
  )
    return <PatternNext {...props} />;
  if (mini.includes('missing') || mini.includes('tray')) return <WhatsMissing {...props} />;
  return <OddOneOut {...props} />;
}

/** Two pictures the same and one different. Tap the different one. */
export function OddOneOut({ topic, say, line, onDone }: ActivityProps) {
  const rounds = Math.max(1, num(topic.params, 'rounds', 3));
  const pool = useMemo(() => itemsOf(topic), [topic]);
  const plan = useMemo(() => {
    const random = rng(topic.id);
    return Array.from({ length: rounds }, () => {
      const [a, b] = shuffled(pool, random);
      const same: Item = a ?? { label: 'circle', image: 'img/circle.jpg' };
      const odd: Item = b ?? { label: 'star', image: 'img/star.jpg' };
      const row = shuffled(
        [
          { it: same, k: 'a' },
          { it: same, k: 'b' },
          { it: odd, k: 'c' },
        ],
        random,
      );
      return { odd, row };
    });
  }, [pool, rounds, topic.id]);
  const [round, setRound] = useState(0);
  const [found, setFound] = useState(false);
  const [wrong, setWrong] = useState<Record<string, number>>({});
  const { praise, retry } = useFeedback({ say, line, topic });
  const later = useLater();
  const prompt = 'Which one is different?';
  useSayOnShow(say, prompt);
  const cur = plan[round];
  if (!cur) return null;
  return (
    <Frame caption={prompt} onReplay={() => say(prompt)}>
      <View style={grid.wrap}>
        {cur.row.map(({ it, k }) => (
          <Tile
            key={`${round}-${k}`}
            item={it}
            size={120}
            wrongTick={wrong[k] ?? 0}
            state={found && it.label === cur.odd.label ? 'right' : 'idle'}
            onPress={() => {
              if (found) return;
              if (it.label === cur.odd.label) {
                setFound(true);
                praise();
                later(() => {
                  if (round + 1 >= rounds) onDone();
                  else {
                    setRound(round + 1);
                    setFound(false);
                  }
                }, 1100);
              } else {
                retry();
                setWrong((w) => ({ ...w, [k]: (w[k] ?? 0) + 1 }));
              }
            }}
          />
        ))}
      </View>
      <Button label="Skip" variant="ghost" onPress={() => onDone()} />
    </Frame>
  );
}

/** Look at a few pictures, then one goes away. Which one is missing? */
export function WhatsMissing({ topic, say, line, onDone }: ActivityProps) {
  const rounds = Math.max(1, num(topic.params, 'rounds', 3));
  const pool = useMemo(() => itemsOf(topic), [topic]);
  const plan = useMemo(() => {
    const random = rng(topic.id);
    return Array.from({ length: rounds }, () => {
      const shown = shuffled(pool, random).slice(0, 3);
      const gone = shown[Math.floor(random() * shown.length)] as Item;
      return {
        shown,
        gone,
        options: shuffled([gone, ...others(pool, gone.label, 1, random)], random),
      };
    });
  }, [pool, rounds, topic.id]);
  const [round, setRound] = useState(0);
  const [hidden, setHidden] = useState(false);
  const [found, setFound] = useState(false);
  const { praise, retry } = useFeedback({ say, line, topic });
  const later = useLater();
  const cur = plan[round];
  const prompt = hidden ? "What's missing?" : 'Look at the pictures. Remember them!';
  useSayOnShow(say, prompt);
  if (!cur) return null;

  const pick = (o: Item) => {
    if (found) return;
    if (o.label !== cur.gone.label) {
      retry();
      return;
    }
    setFound(true);
    praise();
    later(() => {
      if (round + 1 >= rounds) onDone();
      else {
        setRound(round + 1);
        setHidden(false);
        setFound(false);
      }
    }, 1100);
  };

  return (
    <Frame caption={prompt} onReplay={() => say(prompt)}>
      <View style={grid.wrap}>
        {cur.shown
          .filter((s) => !hidden || s.label !== cur.gone.label)
          .map((s) => (
            <Tile key={s.label} item={s} size={100} />
          ))}
      </View>
      {!hidden ? (
        <Button label="Hide one" onPress={() => setHidden(true)} />
      ) : (
        <View style={grid.wrap}>
          {cur.options.map((o) => (
            <Tile key={o.label} item={o} size={110} onPress={() => pick(o)} />
          ))}
        </View>
      )}
    </Frame>
  );
}
