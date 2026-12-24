import { useRouter } from 'expo-router';
import { Button, Screen, Text } from '@/components/ui';
import { useJourney } from '@/features/learning/journey';
import { LearningProgressView } from '@/features/learning/LearningProgressView';
import { useActiveChild } from '@/features/profiles/hooks';

export default function LearningProgressScreen() {
  const router = useRouter();
  const { active } = useActiveChild();
  const { isDone, daysDone, nextDay } = useJourney(active?.id);
  return (
    <Screen footer={<Button label="Done" onPress={() => router.back()} />}>
      <Text variant="title" accessibilityRole="header">
        Learning progress
      </Text>
      {active ? (
        <LearningProgressView
          name={active.first_name}
          childId={active.id}
          isDone={isDone}
          daysDone={daysDone}
          nextDay={nextDay}
          onSyllabus={() => router.push('/grownups/syllabus')}
        />
      ) : null}
    </Screen>
  );
}
