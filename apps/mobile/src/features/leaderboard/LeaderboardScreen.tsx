import { Illustration } from '@tinytrails/art';
import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { Card, Text } from '@/components/ui';
import { BOX_ART, TROPHY_ART } from '@/features/gifts/art.generated';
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
      <View style={styles.top}>
        <Illustration slug="tab_leaderboard" size={96} />
        <Text variant="title" center accessibilityRole="header">
          Leaderboard
        </Text>
      </View>
      {me === null && !mine.isPending ? (
        <Card tone="peach" style={styles.ask}>
          <Illustration slug="parent" size={44} />
          <Text variant="body" style={styles.grow}>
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
          accessibilityLabel={`${i + 1}. ${e.nickname}, ${e.days_done} days, ${e.gifts ?? 0} gifts, ${e.trophies ?? 0} trophies${e.sample ? ', sample' : ''}`}
          style={[styles.row, me && e.nickname === me && !e.sample && styles.me]}
        >
          <Text variant="bodyStrong" style={styles.rank}>
            {i + 1}
          </Text>
          <Illustration slug={`buddy_${e.buddy}`} size={40} />
          <View style={styles.grow}>
            <Text variant="bodyStrong" numberOfLines={1}>
              {e.nickname}
            </Text>
            <View style={styles.extras}>
              <Image source={BOX_ART.plain.ribbon[0]} style={styles.mini} contentFit="contain" accessible={false} />
              <Text variant="caption" color={colors.textSecondary} style={styles.small}>
                {e.gifts ?? 0}
              </Text>
              <Image source={TROPHY_ART.star?.still} style={styles.mini} contentFit="contain" accessible={false} />
              <Text variant="caption" color={colors.textSecondary} style={styles.small}>
                {e.trophies ?? 0}
              </Text>
              {e.sample ? (
                <Text variant="caption" color={colors.textSecondary} style={styles.small}>
                  Sample
                </Text>
              ) : null}
            </View>
          </View>
          {/* Fixed width, so the toffees and numbers line up down the list. */}
          <View style={styles.score}>
            <Illustration slug="toffee_golden" size={22} />
            <Text variant="bodyStrong" style={styles.count}>
              {e.days_done}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.sm, paddingHorizontal: spacing.lg, paddingVertical: spacing.lg },
  top: { alignItems: 'center', gap: spacing.xs, marginBottom: spacing.sm },
  ask: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    minHeight: 56,
  },
  me: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  rank: { width: 26, textAlign: 'center' },
  grow: { flex: 1 },
  extras: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs },
  mini: { width: 18, height: 18 },
  small: { fontSize: 13, lineHeight: 16, marginRight: spacing.sm },
  score: {
    width: 72,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.xs,
  },
  count: { minWidth: 36, textAlign: 'right' },
});
