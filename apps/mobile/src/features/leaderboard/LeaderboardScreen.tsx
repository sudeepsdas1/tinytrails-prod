import { Illustration } from '@tinytrails/art';
import { useQuery } from '@tanstack/react-query';
import { StyleSheet, View } from 'react-native';
import { Card, Text } from '@/components/ui';
import { useActiveChild } from '@/features/profiles/hooks';
import { colors, radius, spacing } from '@/theme/tokens';
import { fetchBoard, getMyNickname } from './api';

/** Child-facing board: a buddy, a nickname and a number. Nothing else about anyone. */
export function LeaderboardContent() {
  const { active } = useActiveChild();
  const board = useQuery({ queryKey: ['leaderboard'], queryFn: fetchBoard, retry: false });
  const mine = useQuery({
    queryKey: ['leaderboard-me', active?.id],
    queryFn: () => getMyNickname(active?.id ?? ''),
    enabled: !!active,
    retry: false,
  });
  const me = mine.data ?? null;

  return (
    <View style={styles.root}>
      <Illustration slug="tab_leaderboard" size={120} />
      {me === null && !mine.isPending ? (
        <Card tone="peach" style={styles.ask}>
          <Illustration slug="parent" size={56} />
          <Text variant="body" center>
            A grown-up can switch on the leaderboard in the grown-ups area.
          </Text>
        </Card>
      ) : null}
      {board.isError ? (
        <Text variant="body" color={colors.textSecondary} center>
          The leaderboard needs the internet. Try again later.
        </Text>
      ) : null}
      {(board.data ?? []).map((e, i) => (
        <View
          key={`${e.nickname}-${i}`}
          accessible
          accessibilityLabel={`${i + 1}. ${e.nickname}, ${e.days_done} days${e.sample ? ', sample' : ''}`}
          style={[styles.row, me && e.nickname === me && !e.sample && styles.me]}
        >
          <Text variant="heading" style={styles.rank}>
            {i + 1}
          </Text>
          <Illustration slug={`buddy_${e.buddy}`} size={56} />
          <View style={styles.grow}>
            <Text variant="bodyStrong" numberOfLines={1}>
              {e.nickname}
            </Text>
            {e.sample ? (
              <Text variant="caption" color={colors.textSecondary}>
                Sample
              </Text>
            ) : null}
          </View>
          <Illustration slug="toffee_golden" size={28} />
          <Text variant="heading">{e.days_done}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.md, padding: spacing.xl, alignItems: 'stretch' },
  ask: { alignItems: 'center', gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 3,
    borderColor: colors.border,
    padding: spacing.sm,
    minHeight: 88,
  },
  me: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  rank: { width: 32, textAlign: 'center' },
  grow: { flex: 1 },
});
