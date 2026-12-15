import { Redirect, Stack } from 'expo-router';
import { useSession } from '@/features/auth/session';
import { useReminderScheduler } from '@/features/notifications/useReminderScheduler';

export default function MainLayout() {
  const status = useSession((s) => s.status);
  useReminderScheduler();
  if (status === 'signedOut') return <Redirect href="/welcome" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
