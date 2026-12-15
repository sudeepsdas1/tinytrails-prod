import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Text } from '@/components/ui';
import { Frame, grid } from '../kit/Frame';
import { useFeedback, useLater, useSayOnShow } from '../kit/hooks';
import { itemsOf, others, rng, shuffled } from '../kit/items';
import { num } from '../kit/params';
import { Tile } from '../kit/Tile';
import type { ActivityProps } from '../types';

/**
 * Weekly review. One quick picture question per word, one try each. Right: cheer. Missed: show the
 * answer, and queue the word so it returns in next week's revision.
 */
export function Quiz({ topic, say, line, onDone }: ActivityProps) {
  const pool = useMemo(() => itemsOf(topic), [topic]);
  const questions = Math.max(
    1,
    Math.min(num(topic.params, 'questions', 4), Math.max(pool.length, 1)),
  );
  const plan = useMemo(() => {
    const random = rng(topic.id);
    return shuffled(pool, random)
      .slice(0, questions)
      .map((target) => ({
        target,
        options: shuffled([target, ...others(pool, target.label, 2, random)], random),
      }));
  }, [pool, questions, topic.id]);
  const [q, setQ] = useState(0);
  const [reveal, setReveal] = useState<string | null>(null);
  const [missed, setMissed] = useState<string[]>([]);
  const { praise } = useFeedback({ say, line, topic });
  const later = useLater();
  const current = plan[q];
  const prompt = current ? `Where is ${current.target.label}?` : '';
  useSayOnShow(say, prompt);
  if (!current) return null;

  const answer = (label: string) => {
    if (reveal) return;
    const right = label === current.target.label;
    const allMissed = right ? missed : [...missed, current.target.label];
    if (right) praise();
    else {
      say(`This is ${current.target.label}.`);
      setMissed(allMissed);
    }
    setReveal(current.target.label);
    later(() => {
      setReveal(null);
      if (q + 1 >= plan.length) onDone({ missedItems: allMissed });
      else setQ(q + 1);
    }, 1400);
  };

  return (
    <Frame caption={prompt} onReplay={() => say(prompt)}>
      <Text variant="caption" center>
        Question {q + 1} of {plan.length}
      </Text>
      <View style={grid.wrap}>
        {current.options.map((o) => (
          <Tile
            key={`${q}-${o.label}`}
            item={o}
            size={130}
            state={reveal ? (o.label === reveal ? 'right' : 'dim') : 'idle'}
            onPress={() => answer(o.label)}
          />
        ))}
      </View>
    </Frame>
  );
}
