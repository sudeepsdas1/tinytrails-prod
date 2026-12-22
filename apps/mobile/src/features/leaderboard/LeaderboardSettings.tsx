import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Banner, Button, Card, Chip, Text, TextField } from '@/components/ui';
import type { ChildProfile } from '@/features/profiles/api';
import { friendlyError } from '@/lib/supabase';
import { colors, spacing } from '@/theme/tokens';
import { NicknameTaken, checkNickname, getMyNickname, joinBoard, leaveBoard } from './api';

/** Grown-ups switch the leaderboard on or off for the active child. Off unless they choose a nickname. */
export function LeaderboardSettings({ child }: { child: ChildProfile }) {
  const client = useQueryClient();
  const mine = useQuery({
    queryKey: ['leaderboard-me', child.id],
    queryFn: () => getMyNickname(child.id),
    retry: false,
  });
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState<string | null>(null);
  const done = () =>
    Promise.all([
      client.invalidateQueries({ queryKey: ['leaderboard-me', child.id] }),
      client.invalidateQueries({ queryKey: ['leaderboard'] }),
    ]);
  const join = useMutation({
    mutationFn: () => joinBoard(child.id, nickname),
    onSuccess: done,
    onError: (e) => setError(e instanceof NicknameTaken ? e.message : friendlyError(e)),
  });
  const leave = useMutation({
    mutationFn: () => leaveBoard(child.id),
    onSuccess: done,
    onError: (e) => setError(friendlyError(e)),
  });
  const on = !!mine.data;

  return (
    <Card style={styles.card}>
      <Text variant="heading">Leaderboard</Text>
      <Text variant="body" color={colors.textSecondary}>
        Shows {child.first_name} as a nickname and a buddy with a day count. No name, photo or
        contact details, ever.
      </Text>
      <View style={styles.wrap} accessibilityRole="radiogroup">
        <Chip label="On" selected={on} onPress={() => undefined} disabled={on} />
        <Chip label="Off" selected={!on} onPress={() => leave.mutate()} disabled={!on} />
      </View>
      {on ? (
        <Text variant="body">Showing as “{mine.data}”.</Text>
      ) : (
        <View style={styles.gap}>
          <TextField
            label="Nickname for the board (not your child’s name)"
            value={nickname}
            onChangeText={(t) => {
              setNickname(t);
              setError(null);
            }}
            maxLength={20}
            autoCapitalize="words"
          />
          <Button
            label="Switch on"
            loading={join.isPending}
            disabled={nickname.trim().length < 2}
            onPress={() => {
              const problem = checkNickname(nickname, child.first_name);
              if (problem) setError(problem);
              else join.mutate();
            }}
          />
        </View>
      )}
      {error ? <Banner message={error} /> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  gap: { gap: spacing.sm },
  wrap: { flexDirection: 'row', gap: spacing.sm },
});
