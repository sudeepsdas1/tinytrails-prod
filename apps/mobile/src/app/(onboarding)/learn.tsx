import { useRouter } from 'expo-router';
import { Button } from '@/components/ui';
import { OnboardingShell } from '@/features/onboarding/OnboardingShell';
import { useOnboarding } from '@/features/onboarding/store';
import { SyllabusPreview } from '@/features/syllabus/SyllabusView';

/** Right after the child's details: what the year holds, month by month. */
export default function Learn() {
  const router = useRouter();
  const { draft } = useOnboarding();
  const name = draft.childName.trim() || 'your child';
  return (
    <OnboardingShell
      step={2}
      title={`What ${name} will learn`}
      subtitle="One short, playful day at a time. Here is the year's plan."
      onNext={() => router.push('/about-you')}
    >
      <SyllabusPreview name={name} />
      <Button label="See the full syllabus" variant="secondary" onPress={() => router.push('/syllabus')} />
    </OnboardingShell>
  );
}
