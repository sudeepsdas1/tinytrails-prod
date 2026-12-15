import { useState } from 'react';
import { Pressable, StyleSheet, View, type GestureResponderEvent } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Button, Text } from '@/components/ui';
import { colors, radius, spacing, touch } from '@/theme/tokens';
import type { ActivityProps } from '../types';
import { Frame } from './Frame';
import { useSayOnShow } from './hooks';
import { num } from './params';

const PALETTE = ['#FF6B6B', colors.sky, colors.yellow, colors.mint, colors.lavender, colors.pink];
const SIZE = 320;
const NAMES = ['red', 'blue', 'yellow', 'green', 'purple', 'pink'];

interface Stroke {
  color: string;
  d: string;
}

/**
 * Finger painting and drawing: pick a colour, draw with a finger. Always succeeds. "Finished!" shows
 * after 3 strokes. Pictures are not saved yet (see docs/known-issues.md): they stay on the screen.
 */
export function DrawPad({ topic, say, line, onDone }: ActivityProps) {
  const colourCount = Math.max(3, Math.min(num(topic.params, 'palette', 4), PALETTE.length));
  const palette = PALETTE.slice(0, colourCount);
  const [color, setColor] = useState(palette[0] as string);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const prompt = line(topic.voice.prompt ?? 'Tap a colour, then draw!');
  useSayOnShow(say, prompt);

  const startStroke = (e: GestureResponderEvent) => {
    const { locationX: x, locationY: y } = e.nativeEvent;
    setStrokes((s) => [...s, { color, d: `M ${x} ${y}` }]);
  };
  const extendStroke = (e: GestureResponderEvent) => {
    const { locationX: x, locationY: y } = e.nativeEvent;
    setStrokes((s) => {
      const last = s[s.length - 1];
      if (!last) return s;
      return [...s.slice(0, -1), { ...last, d: `${last.d} L ${x} ${y}` }];
    });
  };

  return (
    <Frame caption={prompt} onReplay={() => say(prompt)}>
      <View style={styles.palette} accessibilityRole="radiogroup">
        {palette.map((c, i) => (
          <Pressable
            key={c}
            accessibilityRole="radio"
            accessibilityLabel={NAMES[i] ?? 'colour'}
            accessibilityState={{ selected: c === color }}
            onPress={() => {
              setColor(c);
              say(NAMES[i] ?? '');
            }}
            style={[styles.swatch, { backgroundColor: c }, c === color && styles.swatchOn]}
          />
        ))}
      </View>
      <View
        style={styles.canvas}
        onStartShouldSetResponder={() => true}
        onResponderGrant={startStroke}
        onResponderMove={extendStroke}
        accessibilityLabel="Drawing area"
      >
        <Svg width={SIZE} height={SIZE} pointerEvents="none">
          {strokes.map((s, i) => (
            <Path
              key={i}
              d={s.d}
              stroke={s.color}
              strokeWidth={18}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          ))}
        </Svg>
      </View>
      <Text variant="caption" center>
        {strokes.filter((s) => s.d.includes('L')).length} strokes
      </Text>
      {strokes.filter((s) => s.d.includes('L')).length >= 3 ? (
        <Button label="Finished!" onPress={() => onDone()} />
      ) : null}
      <Button label="Clear" variant="ghost" onPress={() => setStrokes([])} />
    </Frame>
  );
}

const styles = StyleSheet.create({
  palette: { flexDirection: 'row', gap: spacing.md, justifyContent: 'center', flexWrap: 'wrap' },
  swatch: {
    width: touch.child,
    height: touch.child,
    borderRadius: radius.pill,
    borderWidth: 4,
    borderColor: colors.border,
  },
  swatchOn: { borderColor: colors.ink, borderWidth: 6 },
  canvas: {
    alignSelf: 'center',
    width: SIZE,
    height: SIZE,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 4,
    borderColor: colors.border,
    overflow: 'hidden',
  },
});
