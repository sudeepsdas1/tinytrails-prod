import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui';
import { jarArt } from '@/features/rewards/art';
import type { ViewHandle } from '@/features/rewards/measure';
import { colors, fonts } from '@/theme/tokens';

/**
 * The 3D glass toffee jar with today's count. The toffees inside fill it up through the day;
 * when one drops in, the jar wobbles on its base. Pass `ref` to find where to fly toffees to.
 */
export function ToffeeJar({ count, size = 72, ref }: { count: number; size?: number; ref?: React.Ref<ViewHandle> }) {
  const [wobble] = useState(() => new Animated.Value(0));
  const last = useRef(count);
  useEffect(() => {
    if (count > last.current) {
      wobble.setValue(0);
      Animated.timing(wobble, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }).start();
    }
    last.current = count;
  }, [count, wobble]);
  const rotate = wobble.interpolate({
    inputRange: [0, 0.15, 0.35, 0.55, 0.75, 1],
    outputRange: ['0deg', '9deg', '-7deg', '4deg', '-2deg', '0deg'],
  });
  const scale = wobble.interpolate({ inputRange: [0, 0.12, 0.4, 1], outputRange: [1, 1.12, 0.97, 1] });
  return (
    <View ref={ref} collapsable={false} accessible accessibilityLabel={`${count} toffees`} style={styles.box}>
      <Animated.View style={{ transform: [{ rotate }, { scale }], transformOrigin: '50% 90%' }}>
        <Image source={jarArt(count)} style={{ width: size, height: size }} contentFit="contain" transition={120} />
      </Animated.View>
      <View style={[styles.count, { minWidth: Math.max(22, size * 0.36) }]}>
        <Text style={[styles.countText, { fontSize: Math.max(13, size * 0.22) }]}>{count}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center' },
  count: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 4,
    backgroundColor: colors.surface,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#F3E6DA',
  },
  countText: { fontFamily: fonts.extrabold, color: colors.ink },
});
