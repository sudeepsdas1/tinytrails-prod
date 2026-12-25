import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Illustration } from '@tinytrails/art';
import { MuteButton } from '@/features/level1/Controls';
import { ParentStrip } from '@/features/player/ParentStrip';
import { colors, radius, spacing, touch } from '@/theme/tokens';

/**
 * Standard activity layout: a hear-it-again button, the grown-up caption and the sound switch (the
 * same one as in every activity), then the play area.
 */
export function Frame({
  caption,
  onReplay,
  children,
}: {
  caption: string;
  onReplay?: () => void;
  children: ReactNode;
}) {
  return (
    <View style={styles.root}>
      <View style={styles.top}>
        {onReplay ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Hear it again"
            onPress={onReplay}
            style={styles.replay}
          >
            <Illustration slug="replay" size={48} />
          </Pressable>
        ) : null}
        <View style={styles.caption}>
          <ParentStrip text={caption} />
        </View>
        <MuteButton size={72} />
      </View>
      {children}
    </View>
  );
}

export const grid = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'center' },
});

const styles = StyleSheet.create({
  root: { gap: spacing.xl, alignItems: 'stretch' },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  caption: { flex: 1 },
  replay: {
    width: touch.child,
    height: touch.child,
    borderRadius: radius.pill,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
