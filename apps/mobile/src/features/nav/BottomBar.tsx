import { Illustration } from '@tinytrails/art';
import { usePathname, useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/ui';
import { colors, radius, spacing, touch } from '@/theme/tokens';

const TABS = [
  { path: '/home', label: 'Trail', icon: 'tab_trail' },
  { path: '/memories', label: 'Memories', icon: 'tab_memories' },
  { path: '/leaderboard', label: 'Leaderboard', icon: 'tab_leaderboard' },
] as const;

/** The three places a child can go. Sits at the bottom of Trail, Memories and Leaderboard. */
export function BottomBar() {
  const router = useRouter();
  const here = usePathname();
  const insets = useSafeAreaInsets();
  return (
    <View
      accessibilityRole="tablist"
      style={[styles.bar, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}
    >
      {TABS.map((t) => {
        const on = here === t.path;
        return (
          <Pressable
            key={t.path}
            accessibilityRole="tab"
            accessibilityLabel={t.label}
            accessibilityState={{ selected: on }}
            onPress={() => {
              if (!on) router.replace(t.path);
            }}
            style={[styles.tab, on && styles.tabOn]}
          >
            <Illustration slug={t.icon} size={44} />
            <Text variant="caption" color={on ? colors.text : colors.textSecondary}>
              {t.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: colors.surface,
    borderTopWidth: 3,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  tab: {
    flex: 1,
    minHeight: touch.child,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.lg,
    paddingVertical: spacing.xs,
  },
  tabOn: { backgroundColor: colors.primaryLight },
});
