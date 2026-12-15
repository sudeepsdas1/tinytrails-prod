import {
  COMPONENT_IDS,
  getLevel,
  type ComponentId,
  type Day,
  type Topic,
} from '@tinytrails/content';
import { Redirect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ActivityHost } from '@/components/activities/registry';
import { Banner, Button, Chip, Screen, Text } from '@/components/ui';
import { resolveLine } from '@/features/player/lines';
import { useActiveChild } from '@/features/profiles/hooks';
import { useVoice } from '@/features/voice/useVoice';
import { isDevMenuEnabled } from '@/lib/env';
import { spacing } from '@/theme/tokens';

function firstUse(level: 1 | 2, id: ComponentId): { day: Day; topic: Topic } | null {
  for (const day of getLevel(level).days) {
    const topic = day.topics.find((t) => t.component === id);
    if (topic) return { day, topic };
  }
  return null;
}

/** Test builds only: try any activity type on its own, with a real topic from the curriculum. */
export default function ActivityPreview() {
  const router = useRouter();
  const { active } = useActiveChild();
  const { say } = useVoice();
  const [id, setId] = useState<ComponentId | null>(null);
  const [run, setRun] = useState(0);
  const [finished, setFinished] = useState(false);
  const level = active?.level ?? 1;
  const ids = useMemo(() => COMPONENT_IDS.filter((c) => firstUse(level, c)), [level]);
  const defaults = getLevel(level).voiceDefaults;
  const name = active?.first_name ?? 'Mia';
  const line = useCallback(
    (text: string, vars?: Record<string, string>) =>
      resolveLine(text, { childName: name, defaults, vars }),
    [name, defaults],
  );
  if (!isDevMenuEnabled) return <Redirect href="/grownups" />;

  const sample = id ? firstUse(level, id) : null;
  return (
    <Screen footer={<Button label="Back" onPress={() => router.back()} />}>
      <Text variant="title" accessibilityRole="header">
        Activity preview
      </Text>
      <Text variant="body">Level {level}. Pick an activity type to try it on its own.</Text>
      <View style={styles.wrap}>
        {ids.map((c) => (
          <Chip
            key={c}
            label={c}
            selected={c === id}
            onPress={() => {
              setId(c);
              setRun((r) => r + 1);
              setFinished(false);
            }}
          />
        ))}
      </View>
      {sample && id ? (
        <View style={styles.stage}>
          <Text variant="heading">{sample.topic.topic}</Text>
          {finished ? (
            <Banner tone="info" message="Finished. Pick it again to replay." />
          ) : (
            <ActivityHost
              key={`${id}-${run}`}
              day={sample.day}
              topic={sample.topic}
              childName={name}
              say={say}
              line={line}
              onDone={() => setFinished(true)}
            />
          )}
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  stage: { gap: spacing.lg },
});
