import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View, type GestureResponderEvent } from 'react-native';
import Svg, { Circle, Path, Polyline } from 'react-native-svg';
import { Text } from '@/components/ui';
import { colors, radius, spacing } from '@/theme/tokens';
import { Frame } from '../kit/Frame';
import { useFeedback, useLater, useSayOnShow } from '../kit/hooks';
import { num, str } from '../kit/params';
import type { ActivityProps } from '../types';

const SIZE = 300;
type Pt = [number, number];

/** Sample points along the shape the child follows. Unknown shape names get a gentle wave. */
export function pathFor(shape: string, variant: number): Pt[] {
  const s = shape.toLowerCase();
  const pts: Pt[] = [];
  if (s.includes('standing')) {
    const x = 90 + variant * 60;
    for (let i = 0; i <= 12; i += 1) pts.push([x, 40 + i * 18]);
  } else if (s.includes('sleeping')) {
    const y = 90 + variant * 60;
    for (let i = 0; i <= 12; i += 1) pts.push([40 + i * 18, y]);
  } else if (s.includes('circle')) {
    for (let i = 0; i <= 24; i += 1) {
      const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
      pts.push([150 + 95 * Math.cos(a), 150 + 95 * Math.sin(a)]);
    }
  } else {
    for (let i = 0; i <= 16; i += 1)
      pts.push([40 + i * 14.5, 150 + Math.sin(i / 2 + variant) * 70]);
  }
  return pts;
}

export function coverageOf(path: readonly Pt[], touched: readonly Pt[], radius = 38): number {
  if (path.length === 0) return 1;
  const hit = path.filter(([px, py]) =>
    touched.some(([tx, ty]) => Math.hypot(px - tx, py - ty) <= radius),
  );
  return hit.length / path.length;
}

/** Follow the dotted path from the start to the end with one finger. Done at 80% covered. */
export function Trace({ topic, say, line, onDone }: ActivityProps) {
  const shape = str(topic.params, 'shape', 'dotted path');
  const paths = Math.max(1, num(topic.params, 'paths', 2));
  const need = num(topic.params, 'coverage', 0.8);
  const [index, setIndex] = useState(0);
  const [touched, setTouched] = useState<Pt[]>([]);
  const path = useMemo(() => pathFor(shape, index), [shape, index]);
  const { praise } = useFeedback({ say, line, topic });
  const later = useLater();
  const prompt = line(topic.voice.prompt ?? 'Follow the dots!');
  useSayOnShow(say, prompt);

  const record = (e: GestureResponderEvent) => {
    const pt: Pt = [e.nativeEvent.locationX, e.nativeEvent.locationY];
    setTouched((t) => [...t, pt]);
  };

  const covered = coverageOf(path, touched);
  const reached = covered >= need;
  useEffect(() => {
    if (!reached) return;
    praise();
    later(() => {
      if (index + 1 >= paths) onDone();
      else {
        setTouched([]);
        setIndex(index + 1);
      }
    }, 1300);
  }, [reached, index, paths, praise, later, onDone]);

  const start = path[0] as Pt;
  const end = path[path.length - 1] as Pt;
  return (
    <Frame caption={prompt} onReplay={() => say(prompt)}>
      <View
        style={styles.canvas}
        onStartShouldSetResponder={() => true}
        onResponderGrant={record}
        onResponderMove={record}
        accessibilityLabel="Tracing area"
      >
        <Svg width={SIZE} height={SIZE} pointerEvents="none">
          <Polyline
            points={path.map((p) => p.join(',')).join(' ')}
            stroke={colors.border}
            strokeWidth={20}
            strokeDasharray="2 22"
            strokeLinecap="round"
            fill="none"
          />
          {touched.length > 1 ? (
            <Path
              d={`M ${touched.map((p) => p.join(' ')).join(' L ')}`}
              stroke={colors.primary}
              strokeWidth={14}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              opacity={0.7}
            />
          ) : null}
          <Circle
            cx={start[0]}
            cy={start[1]}
            r={16}
            fill={colors.yellow}
            stroke={colors.ink}
            strokeWidth={4}
          />
          <Circle
            cx={end[0]}
            cy={end[1]}
            r={16}
            fill={colors.mint}
            stroke={colors.ink}
            strokeWidth={4}
          />
        </Svg>
      </View>
      <Text variant="caption" center>
        Path {index + 1} of {paths}. Start on the yellow dot.
      </Text>
    </Frame>
  );
}

const styles = StyleSheet.create({
  canvas: {
    alignSelf: 'center',
    width: SIZE,
    height: SIZE,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 4,
    borderColor: colors.border,
    marginVertical: spacing.sm,
  },
});
