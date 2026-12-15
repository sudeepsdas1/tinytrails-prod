import { useRouter } from 'expo-router';
import { Illustration } from '@tinytrails/art';
import { ChildForm, isChildValid } from '@/features/onboarding/ChildForm';
import { OnboardingShell } from '@/features/onboarding/OnboardingShell';
import { useOnboarding } from '@/features/onboarding/store';

export default function Child() {
  const router = useRouter();
  const { draft, update } = useOnboarding();
  const values = {
    name: draft.childName,
    month: draft.birthMonth,
    year: draft.birthYear,
    buddy: draft.buddy,
  };
  return (
    <OnboardingShell
      step={1}
      title="Who is exploring?"
      subtitle="We only keep a first name or nickname, a birth month and year, and a buddy."
      hero={<Illustration slug={`buddy_${draft.buddy}`} size={96} />}
      nextDisabled={!isChildValid(values)}
      onNext={() => router.push('/about-you')}
    >
      <ChildForm
        values={values}
        onChange={(p) =>
          update({
            ...(p.name !== undefined ? { childName: p.name } : {}),
            ...(p.month !== undefined ? { birthMonth: p.month } : {}),
            ...(p.year !== undefined ? { birthYear: p.year } : {}),
            ...(p.buddy !== undefined ? { buddy: p.buddy } : {}),
          })
        }
      />
    </OnboardingShell>
  );
}
