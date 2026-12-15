import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Illustration } from '@tinytrails/art';
import { Button, Card, Screen, Text } from '@/components/ui';
import { useActiveChild } from '@/features/profiles/hooks';
import { colors, radius, spacing, touch } from '@/theme/tokens';

export default function Home() {
  const router = useRouter();
  const { active, children, setActive } = useActiveChild();

  if (!active) return null;

  return (
    <Screen
      footer={
        <Button
          label="For grown-ups"
          variant="secondary"
          onPress={() => router.push('/grownups')}
        />
      }
    >
      <View style={styles.hero}>
        <Illustration slug={`buddy_${active.buddy}`} size={200} />
        <Text variant="display" center accessibilityRole="header">
          Hi, {active.first_name}!
        </Text>
      </View>
      <Card tone="peach">
        <Text variant="heading">Your trail is on its way</Text>
        <Text variant="body" color={colors.textSecondary}>
          The first chapters are being built. Come back soon for Level {active.level}.
        </Text>
      </Card>
      {children.length > 1 ? (
        <View style={styles.switcher} accessibilityRole="radiogroup">
          {children.map((c) => {
            const selected = c.id === active.id;
            return (
              <Pressable
                key={c.id}
                accessibilityRole="radio"
                accessibilityLabel={`Play as ${c.first_name}`}
                accessibilityState={{ selected }}
                onPress={() => setActive(c.id)}
                style={[styles.child, selected ? styles.childSelected : styles.childIdle]}
              >
                <Illustration slug={`buddy_${c.buddy}`} size={56} />
                <Text variant="caption" numberOfLines={1}>
                  {c.first_name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: spacing.md, paddingTop: spacing.lg },
  switcher: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'center' },
  child: {
    minWidth: touch.child,
    minHeight: touch.child + 24,
    borderRadius: radius.lg,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.sm,
  },
  childSelected: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  childIdle: { borderColor: colors.border, backgroundColor: colors.surface },
});
