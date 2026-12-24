import { useRouter } from 'expo-router';
import { Button, Screen, Text } from '@/components/ui';
import { useJourney } from '@/features/learning/journey';
import { useActiveChild } from '@/features/profiles/hooks';
import { SyllabusView } from '@/features/syllabus/SyllabusView';

/** The year's syllabus for grown-ups, with the month being played highlighted and finished months ticked. */
export default function SyllabusScreen() {
  const router = useRouter();
  const { active } = useActiveChild();
  const { isDone, nextDay } = useJourney(active?.id);
  return (
    <Screen footer={<Button label="Done" onPress={() => router.back()} />}>
      <Text variant="title" accessibilityRole="header">
        Syllabus
      </Text>
      <SyllabusView name={active?.first_name ?? 'Your child'} isDone={active ? isDone : undefined} nextDay={active ? nextDay : undefined} />
    </Screen>
  );
}
