import { Illustration } from '@tinytrails/art';
import { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui';
import { colors, spacing } from '@/theme/tokens';

/** The toffee jar with today's count. It pops when a toffee drops in. */
export function ToffeeJar({ count, size = 72 }: { count: number; size?: number }) {
  const [pop] = useState(() => new Animated.Value(1));
  const last = useRef(count);
  useEffect(() => {
    if (count > last.current)
      Animated.sequence([
        Animated.timing(pop, { toValue: 1.3, duration: 150, useNativeDriver: true }),
        Animated.timing(pop, { toValue: 1, duration: 200, useNativeDriver: true }),
      ]).start();
    last.current = count;
  }, [count, pop]);
  return (
    <Animated.View
      accessible
      accessibilityLabel={`${count} toffees`}
      style={[styles.box, { transform: [{ scale: pop }] }]}
    >
      <Illustration slug="toffee_jar" size={size} />
      <View style={styles.count}>
        <Text variant="bodyStrong" color={colors.ink}>
          {count}
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center' },
  count: {
    position: 'absolute',
    bottom: spacing.xs,
    minWidth: 26,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 13,
  },
});
