import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import { ParentGate } from '@/features/gate/ParentGate';

/** Everything under /grownups sits behind the parental gate, including deep links. */
export default function GrownUpsLayout() {
  const router = useRouter();
  const [passed, setPassed] = useState(false);
  if (!passed) {
    return <ParentGate onPass={() => setPassed(true)} onCancel={() => router.back()} />;
  }
  return <Stack screenOptions={{ headerShown: false }} />;
}
