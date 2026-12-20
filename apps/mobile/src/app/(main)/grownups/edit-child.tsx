import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Banner, Button, Screen, Text } from '@/components/ui';
import { checkAge } from '@/features/onboarding/age';
import { ChildForm, type ChildValues, isChildValid } from '@/features/onboarding/ChildForm';
import { useChildren, useUpdateChild } from '@/features/profiles/hooks';
import { friendlyError } from '@/lib/supabase';

export default function EditChild() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const children = useChildren();
  const update = useUpdateChild();
  const child = children.data?.find((c) => c.id === id);
  const [edits, setEdits] = useState<Partial<ChildValues>>({});
  const [error, setError] = useState<string | null>(null);

  if (!child) {
    return (
      <Screen footer={<Button label="Back" onPress={() => router.back()} />}>
        <Text variant="title">Child not found</Text>
      </Screen>
    );
  }
  const values: ChildValues = {
    name: child.first_name,
    month: child.birth_month,
    year: child.birth_year,
    buddy: child.buddy,
    ...edits,
  };

  function save() {
    const age = checkAge(values.month, values.year);
    if (!child || age.status !== 'ok' || !values.month || !values.year) return;
    setError(null);
    update.mutate(
      {
        id: child.id,
        child: {
          name: values.name,
          month: values.month,
          year: values.year,
          buddy: values.buddy,
          level: age.level,
        },
      },
      { onSuccess: () => router.back(), onError: (e) => setError(friendlyError(e)) },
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
            loading={update.isPending}
          />
          <Button
            label="Cancel"
            variant="ghost"
            onPress={() => router.back()}
            disabled={update.isPending}
          />
        </>
      }
    >
      <Text variant="title" accessibilityRole="header">
        Edit {child.first_name}
      </Text>
      <ChildForm values={values} onChange={(p) => setEdits((e) => ({ ...e, ...p }))} />
    </Screen>
  );
}
