import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

const COLOURS = ['#F2648E', '#FFCB2E', '#5CCF9E', '#5BC0EB', '#B57EDC', '#FF9F1C'];

interface Piece {
  dx: number;
  up: number;
  fall: number;
  spin: number;
  w: number;
  h: number;
  colour: string;
  round: boolean;
}

function pieces(count: number, spread: number): Piece[] {
  // a fixed pattern (no Math.random) so it looks the same every time and tests stay stable
  return Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2 + (i % 3) * 0.4;
    const r = 0.55 + ((i * 37) % 10) / 22;
    return {
      dx: Math.cos(a) * spread * r,
      up: -(spread * 0.6 + ((i * 53) % 7) * 12) * (0.6 + Math.abs(Math.sin(a)) * 0.6),
      fall: spread * 0.9 + ((i * 29) % 5) * 14,
      spin: (i % 2 ? 1 : -1) * (180 + ((i * 41) % 4) * 90),
      w: i % 4 === 0 ? 12 : 9,
      h: i % 4 === 0 ? 12 : 16,
      colour: COLOURS[i % COLOURS.length]!,
      round: i % 4 === 0,
    };
  });
}

/**
 * A burst of paper confetti from the centre of its box. Plain views moved on the native thread,
 * so it costs almost nothing on slower phones. Changing `fire` starts a new burst.
 */
export function Confetti({ fire, count = 22, spread = 150 }: { fire: number; count?: number; spread?: number }) {
  const [p] = useState(() => new Animated.Value(0));
  const [list] = useState(() => pieces(count, spread));

  useEffect(() => {
    if (fire <= 0) return;
    p.setValue(0);
    Animated.timing(p, { toValue: 1, duration: 1400, easing: Easing.linear, useNativeDriver: true }).start();
  }, [fire, p]);

  // The pieces exist from the start (invisible until a burst), so nothing is created mid-celebration.
  return (
    <View pointerEvents="none" style={styles.root}>
      {list.map((c, i) => (
        <Animated.View
          key={i}
          style={[
            styles.piece,
            {
              width: c.w,
              height: c.h,
              backgroundColor: c.colour,
              borderRadius: c.round ? c.w / 2 : 2,
              opacity: p.interpolate({ inputRange: [0, 0.05, 0.75, 1], outputRange: [0, 1, 1, 0] }),
              transform: [
                { translateX: p.interpolate({ inputRange: [0, 1], outputRange: [0, c.dx] }) },
                {
                  translateY: p.interpolate({
                    // up fast, slowing at the top, then falling (no easing here: the native driver needs plain points)
                    inputRange: [0, 0.12, 0.3, 0.6, 1],
                    outputRange: [0, c.up * 0.75, c.up, c.up + c.fall * 0.4, c.up + c.fall],
                  }),
                },
                { rotate: p.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${c.spin}deg`] }) },
              ],
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  piece: { position: 'absolute' },
});
