import * as Haptics from 'expo-haptics';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Button, Text } from '@/components/ui';
import { instrumentSound, playSound } from '@/features/audio/sounds';
import { colors, radius, spacing, touch } from '@/theme/tokens';
import type { ActivityProps } from '../types';
import { Frame } from './Frame';
import { useFeedback, useLater, useSayOnShow } from './hooks';
import { itemsOf, rng, shuffled, syllables } from './items';
import { num } from './params';

const DEFAULT_NAMES = ['drum', 'bell', 'shaker', 'tambourine'];
const PAD_COLOURS = [colors.pink, colors.sky, colors.yellow, colors.mint];

export function padNamesFor(topic: ActivityProps['topic']): string[] {
  const count = Math.max(2, Math.min(num(topic.params, 'pads', 3), 4));
  const labels = itemsOf(topic).map((i) => i.label);
  const names = [...labels, ...DEFAULT_NAMES].filter((n, i, a) => a.indexOf(n) === i);
  return names.slice(0, count);
}

function PadRow({
  names,
  lit,
  onTap,
}: {
  names: string[];
  lit: string | null;
  onTap: (n: string) => void;
}) {
  return (
    <View style={styles.row}>
      {names.map((n, i) => (
        <Pressable
          key={n}
          accessibilityRole="button"
          accessibilityLabel={n}
          onPress={() => {
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            playSound(instrumentSound(n) ?? 'drum');
            onTap(n);
          }}
          style={[
            styles.pad,
            { backgroundColor: PAD_COLOURS[i % PAD_COLOURS.length] },
            lit === n && styles.lit,
          ]}
        >
          <Text variant="bodyStrong" center>
            {n}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

/**
 * Instrument pads. Taps play a bundled synthesised sound (assets/sounds), plus a buzz and a flash. Modes: free play then "play the X"; repeat a pattern;
 * tap one beat per syllable.
 */
export function Pads({
  topic,
  say,
  line,
  onDone,
  mode,
}: ActivityProps & { mode: 'request' | 'pattern' | 'beats' }) {
  const names = useMemo(() => padNamesFor(topic), [topic]);
  const requests = Math.max(1, num(topic.params, 'requests', 3));
  const { praise, retry } = useFeedback({ say, line, topic });
  const later = useLater();
  const [lit, setLit] = useState<string | null>(null);
  const [freePlay, setFreePlay] = useState(true);
  const [round, setRound] = useState(0);
  const [progress, setProgress] = useState(0);
  const [showing, setShowing] = useState(false);

  const plan = useMemo(() => {
    const random = rng(topic.id);
    const words = itemsOf(topic).map((x) => x.label);
    return Array.from({ length: requests }, (_, i) => {
      if (mode === 'request') return [shuffled(names, random)[i % names.length] as string];
      if (mode === 'pattern') {
        return Array.from(
          { length: 2 + (i > 0 ? 1 : 0) },
          () => names[Math.floor(random() * names.length)] as string,
        );
      }
      const word = words[i % Math.max(words.length, 1)] ?? 'drum';
      return Array.from({ length: syllables(word) }, () => 'drum').concat([word]);
    });
  }, [topic, requests, mode, names]);
  const current = plan[round] ?? [];
  const word = mode === 'beats' ? (current[current.length - 1] ?? '') : '';
  const target = mode === 'beats' ? current.slice(0, -1) : current;

  let prompt: string;
  if (freePlay) prompt = line(topic.voice.intro);
  else if (mode === 'request')
    prompt = line(topic.voice.prompt ?? 'Play the {instrument}!', { instrument: target[0] ?? '' });
  else if (mode === 'beats') prompt = `Tap the drum for every beat in: ${word}.`;
  else prompt = line(topic.voice.prompt ?? 'Listen, then play it back!');
  useSayOnShow(say, prompt);

  const startPattern = () => {
    setShowing(true);
    target.forEach((n, i) => {
      later(() => setLit(n), 600 * (i + 1));
      later(() => setLit(null), 600 * (i + 1) + 350);
    });
    later(() => setShowing(false), 600 * (target.length + 1));
  };

  const finishRound = () => {
    praise();
    later(() => {
      if (round + 1 >= requests) onDone();
      else {
        setRound(round + 1);
        setProgress(0);
      }
    }, 1000);
  };

  const tap = (n: string) => {
    setLit(n);
    later(() => setLit(null), 250);
    if (freePlay || showing) return;
    if (mode === 'beats' || n === target[progress]) {
      const next = progress + 1;
      setProgress(next);
      if (next >= target.length) finishRound();
    } else {
      retry();
      setProgress(0);
    }
  };

  return (
    <Frame caption={prompt} onReplay={() => say(prompt)}>
      <PadRow names={mode === 'beats' ? ['drum'] : names} lit={lit} onTap={tap} />
      {freePlay ? (
        <Button
          label="Let's play the game"
          onPress={() => {
            setFreePlay(false);
            if (mode === 'pattern') later(startPattern, 300);
          }}
        />
      ) : mode === 'pattern' ? (
        <Button
          label="Hear it again"
          variant="secondary"
          onPress={startPattern}
          disabled={showing}
        />
      ) : (
        <Text variant="caption" center>
          Round {round + 1} of {requests}
        </Text>
      )}
      <Button label="Skip" variant="ghost" onPress={() => onDone()} />
    </Frame>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'center' },
  pad: {
    width: 130,
    height: 130,
    borderRadius: radius.pill,
    borderWidth: 5,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: touch.child,
  },
  lit: { transform: [{ scale: 1.12 }], borderColor: colors.primary },
});
