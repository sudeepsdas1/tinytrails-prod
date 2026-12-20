import { StyleSheet, View } from 'react-native';
import { Illustration } from '@tinytrails/art';
import { Button, Card, Text } from '@/components/ui';
import { ageInMonths, describeAge } from '@/features/onboarding/age';
import { colors, radius, spacing } from '@/theme/tokens';
import type { ChildProfile } from './api';

/** One child in the grown-ups area: who they are, and Edit / Make active / Remove. */
export function KidCard({
  child,
  active,
  canRemove,
  confirming,
  busy,
  onEdit,
  onMakeActive,
  onAskRemove,
  onConfirmRemove,
  onCancelRemove,
}: {
  child: ChildProfile;
  active: boolean;
  canRemove: boolean;
  confirming: boolean;
  busy: boolean;
  onEdit: () => void;
  onMakeActive: () => void;
  onAskRemove: () => void;
  onConfirmRemove: () => void;
  onCancelRemove: () => void;
}) {
  const age = describeAge(ageInMonths(child.birth_month, child.birth_year, new Date()));
  return (
    <Card tone={active ? 'mint' : 'plain'} style={styles.card}>
      <View style={styles.top}>
        <Illustration slug={`buddy_${child.buddy}`} size={64} />
        <View style={styles.who}>
          <Text variant="heading" numberOfLines={1}>
            {child.first_name}
          </Text>
          <Text variant="caption" color={colors.textSecondary}>
            {age}
          </Text>
        </View>
        {active ? (
          <View style={styles.badge}>
            <Text variant="caption">Playing now</Text>
          </View>
        ) : null}
      </View>
      {confirming ? (
        <View style={styles.gap}>
          <Text variant="body">
            Remove {child.first_name}? Their progress, stars and streak are deleted for good.
          </Text>
          <Button label="Yes, remove" loading={busy} onPress={onConfirmRemove} />
          <Button label="Keep" variant="secondary" onPress={onCancelRemove} disabled={busy} />
        </View>
      ) : (
        <View style={styles.row}>
          <Button label="Edit" variant="secondary" onPress={onEdit} />
          {active ? null : <Button label="Make active" onPress={onMakeActive} />}
          {canRemove ? <Button label="Remove" variant="ghost" onPress={onAskRemove} /> : null}
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  who: { flex: 1 },
  badge: {
    backgroundColor: colors.peach,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  gap: { gap: spacing.sm },
});
