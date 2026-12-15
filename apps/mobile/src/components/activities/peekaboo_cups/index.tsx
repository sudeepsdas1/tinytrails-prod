import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui';
import { Frame } from '../kit/Frame';
import { useFeedback, useLater, useSayOnShow } from '../kit/hooks';
import { itemsOf, rng } from '../kit/items';
import { num } from '../kit/params';
import { Tile } from '../kit/Tile';
import { colors, radius, spacing } from '@/theme/tokens';
import type { ActivityProps } from '../types';

type Phase = 'show' | 'hidden' | 'found';

/** An item hides under one of 2 or 3 cups. Wrong cup: lift it, show it is empty, try again. */
export function PeekabooCups({ topic, say, line, onDone }: ActivityProps) {
  const cups = Math.max(2, Math.min(num(topic.params, 'cups', 2), 3));
  const rounds = Math.max(1, num(topic.params, 'rounds', 3));
  const items = useMemo(() => itemsOf(topic), [topic]);
  const spots = useMemo(() => {
    const random = rng(topic.id);
    return Array.from({ length: rounds }, () => Math.floor(random() * cups));
  }, [topic.id, rounds, cups]);
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>('show');
  const [lifted, setLifted] = useState<number | null>(null);
  const { praise, retry } = useFeedback({ say, line, topic });
  const later = useLater();
  const item = items[round % Math.max(items.length, 1)];
  const spot = spots[round] ?? 0;
  const prompt =
    phase === 'show' ? line(topic.voice.intro) : line(topic.voice.prompt ?? 'Where is it?');
  useSayOnShow(say, prompt);
  if (!item) return null;

  return (
    <Frame caption={prompt} onReplay={() => say(prompt)}>
      {phase === 'show' ? (
        <View style={{ alignItems: 'center', gap: spacing.lg }}>
          <Tile item={item} size={150} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Hide it"
            onPress={() => setPhase('hidden')}
            style={styles.go}
          >
            <Text variant="button">Hide it!</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.row}>
          {Array.from({ length: cups }, (_, i) => {
            const open = lifted === i || phase === 'found';
            const holds = i === spot;
            return (
              <View key={i} style={styles.slot}>
                {open && (holds || phase === 'found') && holds ? (
                  <Tile item={item} size={96} />
                ) : null}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Cup ${i + 1}`}
                  onPress={() => {
                    if (phase === 'found') return;
                    setLifted(i);
                    if (holds) {
                      setPhase('found');
                      say('Peekaboo!');
                      praise();
                      later(() => {
                        if (round + 1 >= rounds) onDone();
                        else {
                          setRound(round + 1);
                          setPhase('show');
                          setLifted(null);
                        }
                      }, 1400);
                    } else {
                      retry();
                      later(() => setLifted(null), 900);
                    }
                  }}
                  style={[styles.cup, open && styles.cupUp]}
                >
                  <Text variant="caption" color={colors.white}>
                    {open && !holds ? 'Empty' : ''}
                  </Text>
                </Pressable>
              </View>
            );
          })}
        </View>
      )}
    </Frame>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.lg,
    minHeight: 240,
    alignItems: 'flex-end',
  },
  slot: { alignItems: 'center', justifyContent: 'flex-end', gap: spacing.sm },
  cup: {
    width: 104,
    height: 120,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
    backgroundColor: colors.pink,
    borderWidth: 5,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cupUp: { transform: [{ translateY: -36 }], opacity: 0.85 },
  go: {
    minHeight: 88,
    minWidth: 200,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
});
