import type { Day, LevelNumber } from '@tinytrails/content';
import { getLevel } from '@tinytrails/content';
import { useCallback, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ActivityHost } from '@/components/activities/registry';
import type { ActivityResult } from '@/components/activities/types';
import { Button, Screen, StepDots } from '@/components/ui';
import type { ChildProfile } from '@/features/profiles/api';
import { computeStreak } from '@/features/progress/streak';
import { useProgressStore, type TopicRecord } from '@/features/progress/store';
import { syncProgress } from '@/features/progress/sync';
import { track } from '@/features/analytics/analytics';
import { useVoice } from '@/features/voice/useVoice';
import { clock } from '@/lib/clock';
import { spacing } from '@/theme/tokens';
import { IntroStep } from './IntroStep';
import { resolveLine } from './lines';
import { OutroStep } from './OutroStep';
import { ParentCardStep, type ParentCardOutcome } from './ParentCardStep';
import { RevisionStep } from './RevisionStep';
import { buildSteps } from './steps';
import { TaskIntroStep } from './TaskIntroStep';

/** Runs one chapter from the curriculum: intro, then for each topic revision, activity and parent card, then outro. */
export function DayPlayer({
  child,
  day,
  onExit,
}: {
  child: ChildProfile;
  day: Day;
  onExit: () => void;
}) {
  const level = child.level as LevelNumber;
  const defaults = useMemo(() => getLevel(level).voiceDefaults, [level]);
  const steps = useMemo(() => buildSteps(day), [day]);
  const { say } = useVoice();
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState<{ stars: number; streak: number; summary: string } | null>(
    null,
  );
  const topicDraft = useRef<Record<string, TopicRecord>>({});

  const line = useCallback(
    (text: string, vars?: Record<string, string>) =>
      resolveLine(text, { childName: child.first_name, defaults, vars }),
    [child.first_name, defaults],
  );

  const draftFor = (topicId: string): TopicRecord =>
    topicDraft.current[topicId] ?? {
      topicId,
      revisionDone: false,
      activityDone: false,
      parentCard: null,
      missedItems: [],
      updatedAt: clock.nowIso(),
      synced: false,
    };

  const patchTopic = (topicId: string, patch: Partial<TopicRecord>) => {
    const next = { ...draftFor(topicId), ...patch, updatedAt: clock.nowIso(), synced: false };
    topicDraft.current[topicId] = next;
    useProgressStore.getState().saveTopic(child.id, next);
  };

  const finishDay = () => {
    const store = useProgressStore.getState();
    const summary = line(day.parentSummary);
    store.saveDay(child.id, {
      level,
      day: day.day,
      completedOn: clock.today(),
      completedAt: clock.nowIso(),
      stars: day.outro.stars,
      summary,
      synced: false,
    });
    const days = Object.values(useProgressStore.getState().byChild[child.id]?.days ?? {});
    const streak = computeStreak(
      days.map((d) => d.completedOn),
      clock.today(),
    ).current;
    setResult({ stars: day.outro.stars, streak, summary });
    track({ name: 'chapter_completed', params: { level, day: day.day } });
    void syncProgress(child.id);
  };

  const next = () => {
    const target = index + 1;
    if (steps[target]?.kind === 'outro') finishDay();
    setIndex(target);
  };

  const step = steps[index];
  if (!step) return null;
  const topic = 'topic' in step ? day.topics[step.topic] : undefined;

  let body: React.ReactNode = null;
  if (step.kind === 'intro') {
    body = (
      <IntroStep
        buddy={child.buddy}
        title={day.title}
        day={day}
        text={line(day.intro.voice)}
        say={say}
        onNext={next}
      />
    );
  } else if (step.kind === 'revision' && topic) {
    const r = topic.revisionFirst;
    body = (
      <RevisionStep
        key={topic.id}
        revision={r}
        buddy={child.buddy}
        voice={line(r.voice)}
        prompt={line(r.prompt)}
        say={say}
        onNext={() => {
          patchTopic(topic.id, { revisionDone: true });
          next();
        }}
      />
    );
  } else if (step.kind === 'task' && topic) {
    body = (
      <TaskIntroStep
        key={topic.id}
        topic={topic}
        number={step.topic + 1}
        total={day.topics.length}
        voice={line(topic.voice.intro)}
        say={say}
        onNext={next}
      />
    );
  } else if (step.kind === 'activity' && topic) {
    body = (
      <ActivityHost
        key={topic.id}
        day={day}
        topic={topic}
        childName={child.first_name}
        say={say}
        line={line}
        onDone={(res?: ActivityResult) => {
          patchTopic(topic.id, {
            activityDone: true,
            missedItems: res?.missedItems ?? [],
            ...(res?.parentCard ? { parentCard: res.parentCard } : {}),
          });
          next();
        }}
      />
    );
  } else if (step.kind === 'parentCard' && topic?.parentCard) {
    body = (
      <ParentCardStep
        key={topic.id}
        card={topic.parentCard}
        say={say}
        spokenText={
          topic.parentCard.offScreen
            ? 'Look away from the screen. Your grown-up has a job for you.'
            : ''
        }
        onFinish={(outcome: ParentCardOutcome) => {
          patchTopic(topic.id, { parentCard: outcome });
          next();
        }}
      />
    );
  } else if (step.kind === 'outro' && result) {
    body = (
      <OutroStep
        buddy={child.buddy}
        text={line(day.outro.voice)}
        stars={result.stars}
        streak={result.streak}
        summary={result.summary}
        say={say}
        onFinish={onExit}
      />
    );
  }

  return (
    <Screen
      footer={
        step.kind === 'outro' ? undefined : (
          <View style={styles.footer}>
            <StepDots total={steps.length} current={index} />
            <Button label="Stop for now" variant="ghost" onPress={onExit} />
          </View>
        )
      }
    >
      {body}
    </Screen>
  );
}

const styles = StyleSheet.create({ footer: { gap: spacing.sm } });
