import { Illustration } from '@tinytrails/art';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Button, Text } from '@/components/ui';
import { playSound } from '@/features/audio/sounds';
import { colors, radius, spacing } from '@/theme/tokens';
import { Frame } from '../kit/Frame';
import { useSayOnShow } from '../kit/hooks';
import { num } from '../kit/params';
import type { ActivityProps } from '../types';

/** Sing and move together. A big clap button; the song repeats `repeat` times. */
export function SongPlayer({ topic, say, line, onDone }: ActivityProps) {
  const verses = Math.max(1, num(topic.params, 'repeat', 2));
  const [verse, setVerse] = useState(1);
  const [claps, setClaps] = useState(0);
  const text = line(topic.voice.prompt ?? topic.voice.intro);
  useSayOnShow(say, text);
  return (
    <Frame caption={text} onReplay={() => say(text)}>
      <View style={styles.center}>
        <Text variant="title" center>
          {topic.topic}
        </Text>
        <Text variant="heading" color={colors.textSecondary}>
          Verse {verse} of {verses}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clap"
          onPress={() => {
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            playSound('clap');
            setClaps((c) => c + 1);
          }}
          style={styles.clap}
        >
          <Illustration slug="star" size={120} />
        </Pressable>
        <Text variant="heading">{claps} claps</Text>
      </View>
      <Button
        label={verse >= verses ? 'We sang it!' : 'Sing it again'}
        onPress={() => (verse >= verses ? onDone() : setVerse(verse + 1))}
      />
    </Frame>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: spacing.lg },
  clap: {
    width: 180,
    height: 180,
    borderRadius: radius.pill,
    backgroundColor: colors.yellow,
    borderWidth: 6,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
