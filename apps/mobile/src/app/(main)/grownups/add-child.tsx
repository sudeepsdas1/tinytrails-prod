import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Banner, Button, Screen, Text } from '@/components/ui';
import { checkAge } from '@/features/onboarding/age';
import { ChildForm, type ChildValues, isChildValid } from '@/features/onboarding/ChildForm';
import { useAddChild } from '@/features/profiles/hooks';
import { friendlyError } from '@/lib/supabase';

export default function AddChild() {
  const router = useRouter();
  const add = useAddChild();
  const [values, setValues] = useState<ChildValues>({
    name: '',
    month: null,
    year: null,
    buddy: 'bunny',
  });
  const [error, setError] = useState<string | null>(null);

  function save() {
    const age = checkAge(values.month, values.year);
    if (age.status !== 'ok' || !values.month || !values.year) return;
    setError(null);
    add.mutate(
      {
        name: values.name,
        month: values.month,
        year: values.year,
        buddy: values.buddy,
        level: age.level,
      },
      { onSuccess: () => router.dismissTo('/home'), onError: (e) => setError(friendlyError(e)) },
    );
  }

  return (
    <Screen
      footer={
        <>
          {error ? <Banner message={error} /> : null}
          <Button
            label="Save"
            onPress={save}
            disabled={!isChildValid(values)}
            loading={add.isPending}
          />
          <Button
            label="Cancel"
            variant="ghost"
            onPress={() => router.back()}
            disabled={add.isPending}
          />
        </>
      }
    >
      <Text variant="title" accessibilityRole="header">
        Add a child
      </Text>
      <ChildForm values={values} onChange={(p) => setValues((v) => ({ ...v, ...p }))} />
    </Screen>
  );
}
