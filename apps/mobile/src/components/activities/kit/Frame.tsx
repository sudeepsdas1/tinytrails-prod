import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Illustration } from '@tinytrails/art';
import { ParentStrip } from '@/features/player/ParentStrip';
import { colors, radius, spacing, touch } from '@/theme/tokens';

/** Standard activity layout: a replay-the-instruction button, the grown-up caption, then the play area. */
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
            <Illustration slug="speaker" size={48} />
          </Pressable>
        ) : null}
        <View style={styles.caption}>
          <ParentStrip text={caption} />
        </View>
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
