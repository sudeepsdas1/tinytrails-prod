import { Illustration } from '@tinytrails/art';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Button, Text } from '@/components/ui';
import { colors, spacing } from '@/theme/tokens';
import { Frame } from '../kit/Frame';
import { useSayOnShow } from '../kit/hooks';
import { num } from '../kit/params';
import type { ActivityProps } from '../types';

const RING = 220;
const STROKE = 18;

/** A countdown ring while parent and child do the move together. "We did it" ends it. */
export function MoveTimer({ topic, say, line, onDone }: ActivityProps) {
  const total = Math.max(5, num(topic.params, 'seconds', 30));
  const [left, setLeft] = useState(total);
  const [running, setRunning] = useState(false);
  const text = line(topic.voice.prompt ?? topic.voice.intro);
  useSayOnShow(say, text);
  useEffect(() => {
    if (!running || left <= 0) return;
    const id = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [running, left]);
  useEffect(() => {
    if (running && left === 0) say(line('@praise'));
  }, [running, left, say, line]);

  const r = (RING - STROKE) / 2;
  const circumference = 2 * Math.PI * r;
  const progress = 1 - left / total;
  return (
    <Frame caption={text} onReplay={() => say(text)}>
      <View style={styles.center}>
        <Text variant="title" center accessibilityRole="header">
          {topic.topic}
        </Text>
        <View style={styles.ringBox}>
          <Svg width={RING} height={RING} style={StyleSheet.absoluteFill}>
            <Circle
              cx={RING / 2}
              cy={RING / 2}
              r={r}
              stroke={colors.border}
              strokeWidth={STROKE}
              fill="none"
            />
            <Circle
              cx={RING / 2}
              cy={RING / 2}
              r={r}
              stroke={colors.primary}
              strokeWidth={STROKE}
              strokeLinecap="round"
              fill="none"
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={circumference * (1 - progress)}
              transform={`rotate(-90 ${RING / 2} ${RING / 2})`}
            />
          </Svg>
          <Illustration slug="buddy_lion" size={120} />
        </View>
        <Text variant="heading" accessibilityLabel={`${left} seconds left`}>
          {left}
        </Text>
      </View>
      {!running ? (
        <Button
          label="Ready, steady, go!"
          onPress={() => {
            setRunning(true);
            say(text);
          }}
        />
      ) : (
        <Button label="We did it!" onPress={() => onDone()} disabled={left > 0} />
      )}
      {running && left > 0 ? (
        <Button label="Skip" variant="ghost" onPress={() => onDone()} />
      ) : null}
    </Frame>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: spacing.lg },
  ringBox: { width: RING, height: RING, alignItems: 'center', justifyContent: 'center' },
});
