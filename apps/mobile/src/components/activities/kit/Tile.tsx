import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';
import { ContentImage } from '@/components/ContentImage';
import { Text } from '@/components/ui';
import { colors, radius, spacing, touch } from '@/theme/tokens';
import { useBounce, useShake } from './hooks';
import type { Item } from './items';

export type TileState = 'idle' | 'selected' | 'right' | 'dim';

/**
 * A big tappable picture (at least 88 dp). Wrong answers wobble; there is no red and no penalty.
 * `wrongTick` changes every time a wrong answer should wobble this tile.
 */
export function Tile({
  item,
  size = 140,
  state = 'idle',
  silhouette = false,
  showLabel = false,
  wrongTick = 0,
  rightTick = 0,
  onPress,
  accessibilityLabel,
}: {
  item: Item;
  size?: number;
  state?: TileState;
  silhouette?: boolean;
  showLabel?: boolean;
  wrongTick?: number;
  rightTick?: number;
  onPress?: () => void;
  accessibilityLabel?: string;
}) {
  const { style: shakeStyle, shake } = useShake();
  const { style: bounceStyle, bounce } = useBounce();
  const prevWrong = useRef(wrongTick);
  const prevRight = useRef(rightTick);
  useEffect(() => {
    if (wrongTick !== prevWrong.current) {
      prevWrong.current = wrongTick;
      shake();
    }
  }, [wrongTick, shake]);
  useEffect(() => {
    if (rightTick !== prevRight.current) {
      prevRight.current = rightTick;
      bounce();
    }
  }, [rightTick, bounce]);
  const box = Math.max(touch.child, size);
  return (
    <Animated.View style={[shakeStyle, bounceStyle]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? item.label}
        accessibilityState={{ selected: state === 'selected' }}
        disabled={!onPress}
        onPress={onPress}
        style={[
          styles.tile,
          { width: box + spacing.md, minHeight: box + spacing.md },
          state === 'selected' && styles.selected,
          state === 'right' && styles.right,
          state === 'dim' && styles.dim,
        ]}
      >
        <ContentImage
          image={item.image}
          label={item.label}
          size={box - spacing.sm}
          silhouette={silhouette}
        />
        {showLabel ? (
          <Text variant="caption" center>
            {item.label}
          </Text>
        ) : null}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 4,
    borderColor: colors.border,
    padding: spacing.xs,
  },
  selected: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  right: { borderColor: colors.success, backgroundColor: '#E6F7EF' },
  dim: { opacity: 0.45 },
});
