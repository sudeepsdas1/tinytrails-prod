import { useRouter } from 'expo-router';
import { Button, Screen, Text } from '@/components/ui';
import { useOnboarding } from '@/features/onboarding/store';
import { SyllabusView } from '@/features/syllabus/SyllabusView';

/** The full syllabus during sign-up (no child profile yet, so nothing is ticked). */
export default function OnboardingSyllabus() {
  const router = useRouter();
  const { draft } = useOnboarding();
  return (
    <Screen footer={<Button label="Back" onPress={() => router.back()} />}>
      <Text variant="title" accessibilityRole="header">
        The full syllabus
      </Text>
      <SyllabusView name={draft.childName.trim() || 'Your child'} />
    </Screen>
  );
}
