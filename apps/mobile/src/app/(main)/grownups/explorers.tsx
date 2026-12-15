import { Illustration } from '@tinytrails/art';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Banner, Button, Card, Screen, Text, TextField } from '@/components/ui';
import { fetchExplorers, joinBoard, leaveBoard } from '@/features/explorers/api';
import { useActiveChild } from '@/features/profiles/hooks';
import { ApiUnavailable } from '@/lib/api';
import { friendlyError } from '@/lib/supabase';
import { colors, spacing } from '@/theme/tokens';

/** Parents only. Shows nicknames and numbers; never names, photos or contact details. */
export default function Explorers() {
  const router = useRouter();
  const { active } = useActiveChild();
  const [nickname, setNickname] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const board = useQuery({ queryKey: ['explorers'], queryFn: fetchExplorers, retry: false });
  const join = useMutation({
    mutationFn: () => joinBoard(active?.id ?? '', nickname.trim()),
    onSuccess: () => {
      setMessage('Joined the board with that nickname.');
      void board.refetch();
    },
    onError: (e) => setMessage(friendlyError(e)),
  });
  const leave = useMutation({
    mutationFn: () => leaveBoard(active?.id ?? ''),
    onSuccess: () => {
      setMessage('Removed from the board.');
      void board.refetch();
    },
    onError: (e) => setMessage(friendlyError(e)),
  });
  const unavailable = board.error instanceof ApiUnavailable;

  return (
    <Screen footer={<Button label="Back" onPress={() => router.back()} />}>
      <Text variant="title" accessibilityRole="header">
        Explorers board
      </Text>
      <Text variant="body" color={colors.textSecondary}>
        A friendly board of nicknames and numbers. Only a nickname you choose is shown, never your
        child&apos;s name, photo or anything else. Entries marked Sample are examples.
      </Text>
      {unavailable ? (
        <Banner
          tone="info"
          message="The board needs the Tiny Trails server, which is not set up in this build yet."
        />
      ) : board.error ? (
        <Banner message={friendlyError(board.error)} />
      ) : null}
      {message ? <Banner tone="info" message={message} /> : null}
      {(board.data ?? []).map((e, i) => (
        <Card key={`${e.nickname}-${i}`} style={styles.row}>
          <Illustration slug={`buddy_${e.buddy}`} size={56} />
          <View style={styles.grow}>
            <Text variant="bodyStrong">
              {e.nickname}
              {e.sample ? ' (sample)' : ''}
            </Text>
            <Text variant="caption" color={colors.textSecondary}>
              {e.days_done} days done · {e.streak} day streak
            </Text>
          </View>
        </Card>
      ))}
      {active && !unavailable ? (
        <Card style={styles.join}>
          <Text variant="heading">Put {active.first_name} on the board?</Text>
          <TextField
            label="Board nickname (not the real name)"
            value={nickname}
            onChangeText={setNickname}
            maxLength={20}
            autoCapitalize="words"
          />
          <Button
            label="Join the board"
            onPress={() => join.mutate()}
            loading={join.isPending}
            disabled={nickname.trim().length < 2}
          />
          <Button
            label="Remove from the board"
            variant="secondary"
            onPress={() => leave.mutate()}
            loading={leave.isPending}
          />
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  grow: { flex: 1 },
  join: { gap: spacing.md },
});
