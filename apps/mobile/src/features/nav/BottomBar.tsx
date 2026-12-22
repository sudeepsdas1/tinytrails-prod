import { Illustration } from '@tinytrails/art';
import { usePathname, useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/ui';
import { fonts, spacing, touch } from '@/theme/tokens';

const TABS = [
  { path: '/home', label: 'Trail', icon: 'tab_trail' },
  { path: '/memories', label: 'Memories', icon: 'tab_memories' },
  { path: '/leaderboard', label: 'Leaderboard', icon: 'tab_leaderboard' },
  // Opens on top of the current screen; the parental gate is shown before anything else.
  { path: '/grownups', label: 'Grown-ups', icon: 'parent' },
] as const;

/** How far a stone stands up from the grass; it sinks almost all the way when pressed. */
const DEPTH = 7;

/**
 * The bottom menu on Trail, Memories and Leaderboard, in the look of the 3D trail: four raised
 * stepping stones on a strip of grass. The open place is the orange stone, like today's stone on
 * the trail. Drawn with plain views (a darker edge under each stone gives the depth), so it costs
 * nothing next to the 3D trail: no GL, no running animations.
 */
export function BottomBar() {
  const router = useRouter();
  const here = usePathname();
  const insets = useSafeAreaInsets();
  return (
    <View accessibilityRole="tablist" style={[styles.bar, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
      {TABS.map((t) => {
        const on = here === t.path;
        return (
          <Pressable
            key={t.path}
            accessibilityRole="tab"
            accessibilityLabel={t.label}
            accessibilityState={{ selected: on }}
            onPress={() => {
              if (t.path === '/grownups') router.push(t.path);
              else if (!on) router.replace(t.path);
            }}
            style={styles.tab}
          >
            {({ pressed }) => (
              <View style={[styles.edge, on && styles.edgeOn]}>
                <View
                  style={[
                    styles.stone,
                    on && styles.stoneOn,
                    pressed && { transform: [{ translateY: DEPTH - 2 }] },
                  ]}
                >
                  {/* Soft light on the top of the stone, as the sun lights the trail. */}
                  <View pointerEvents="none" style={[styles.shine, on && styles.shineOn]} />
                  <Illustration slug={t.icon} size={36} />
                  <Text style={[styles.label, on && styles.labelOn]} numberOfLines={1}>
                    {t.label}
                  </Text>
                </View>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

// Colours from the trail: the meadow, the cream day stones with their sandy rim, and the orange
// "today" stone.
const GRASS = '#A6D77C';
const GRASS_EDGE = '#86C46A';
const STONE = '#FFF4E0';
const STONE_EDGE = '#D9C49C';
const TODAY = '#FF9F43';
const TODAY_EDGE = '#D9772A';

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: GRASS,
    borderTopWidth: 4,
    borderTopColor: GRASS_EDGE,
    paddingTop: spacing.sm + 2,
    paddingHorizontal: spacing.sm + 2,
  },
  tab: { flex: 1, minHeight: touch.child },
  edge: {
    flex: 1,
    borderRadius: 22,
    backgroundColor: STONE_EDGE,
    paddingBottom: DEPTH,
  },
  edgeOn: { backgroundColor: TODAY_EDGE },
  stone: {
    flex: 1,
    borderRadius: 22,
    backgroundColor: STONE,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xs + 2,
    overflow: 'hidden',
  },
  stoneOn: { backgroundColor: TODAY },
  shine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '45%',
    backgroundColor: '#FFFFFF',
    opacity: 0.35,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
  },
  shineOn: { opacity: 0.18 },
  label: {
    fontFamily: fonts.extrabold,
    fontSize: 12.5,
    lineHeight: 16,
    color: '#7A6447',
    marginTop: 2,
  },
  labelOn: { color: '#FFFFFF' },
});
