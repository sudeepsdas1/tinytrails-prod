import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { playSound, type SoundName } from '@/features/audio/sounds';
import type { ActivityProps } from '../types';
import { Frame, grid } from './Frame';
import { useFeedback, useLater, useSayOnShow } from './hooks';
import { itemsOf, others, rng, shuffled, type Item } from './items';
import { num, strList } from './params';
import { Tile } from './Tile';

export interface ChoiceOptions {
  /** Words said before the prompt, e.g. "Listen!" for sound games. */
  speakTarget?: (target: Item) => string;
  /** A sound to play after the prompt (and again on replay). */
  soundFor?: (target: Item) => SoundName | undefined;
  /** Hide the label under each picture (default hides). */
  showLabels?: boolean;
}

/**
 * The "find the right picture" loop used by choice, audio_choice and the quiz-like mini games.
 * A wrong tap wobbles the picture and says a gentle retry; the round only ends on the right answer.
 */
export function ChoiceRounds({
  topic,
  say,
  line,
  onDone,
  speakTarget,
  soundFor,
  showLabels,
}: ActivityProps & ChoiceOptions) {
  const { praise, retry } = useFeedback({ say, line, topic });
  const later = useLater();
  const pool = useMemo(() => itemsOf(topic), [topic]);
  const rounds = Math.max(1, num(topic.params, 'rounds', 3));
  const optionCount = Math.max(2, Math.min(num(topic.params, 'options', 3), pool.length || 2));

  const plan = useMemo(() => {
    const random = rng(topic.id);
    const targetsParam = strList(topic.params, 'targets').length
      ? strList(topic.params, 'targets')
      : strList(topic.params, 'sounds');
    const labels = targetsParam.length ? targetsParam : pool.map((p) => p.label);
    return Array.from({ length: rounds }, (_, i) => {
      const label = labels[i % Math.max(labels.length, 1)] ?? pool[0]?.label ?? topic.topic;
      const target = pool.find((p) => p.label === label) ?? { label, image: `img/${label}.jpg` };
      const options = shuffled(
        [target, ...others(pool, target.label, optionCount - 1, random)],
        random,
      );
      return { target, options };
    });
  }, [topic, pool, rounds, optionCount]);

  const [round, setRound] = useState(0);
  const [wrong, setWrong] = useState<Record<string, number>>({});
  const [right, setRight] = useState<string | null>(null);
  const [missed, setMissed] = useState<string[]>([]);

  const current = plan[round];
  const spoken = current
    ? (speakTarget?.(current.target) ??
      line(topic.voice.prompt ?? topic.voice.intro, {
        target: current.target.label,
        item: current.target.label,
      }))
    : '';
  useSayOnShow(say, spoken);

  // Play the target's sound after the spoken prompt, so they do not talk over each other.
  // The timer is cancelled when the round changes or the screen closes.
  const [replays, setReplays] = useState(0);
  const sound = current ? soundFor?.(current.target) : undefined;
  useEffect(() => {
    if (!sound) return undefined;
    const id = setTimeout(() => playSound(sound), 500 + spoken.length * 75);
    return () => clearTimeout(id);
  }, [sound, spoken, round, replays]);
  if (!current) return null;

  const choose = (item: Item) => {
    if (right) return;
    if (item.label === current.target.label) {
      setRight(item.label);
      praise();
      later(() => {
        setRight(null);
        if (round + 1 >= rounds) onDone({ missedItems: missed });
        else setRound(round + 1);
      }, 1100);
    } else {
      retry();
      setWrong((w) => ({ ...w, [item.label]: (w[item.label] ?? 0) + 1 }));
      setMissed((m) => (m.includes(current.target.label) ? m : [...m, current.target.label]));
    }
  };

  return (
    <Frame
      caption={spoken}
      onReplay={() => {
        say(spoken);
        setReplays((n) => n + 1);
      }}
    >
      <View style={grid.wrap}>
        {current.options.map((o) => (
          <Tile
            key={`${round}-${o.label}`}
            item={o}
            size={current.options.length > 3 ? 120 : 150}
            showLabel={showLabels}
            state={right ? (o.label === right ? 'right' : 'dim') : 'idle'}
            wrongTick={wrong[o.label] ?? 0}
            rightTick={right === o.label ? 1 : 0}
            onPress={() => choose(o)}
            accessibilityLabel={o.label}
          />
        ))}
      </View>
    </Frame>
  );
}
