import { Redirect, Stack } from 'expo-router';
import { useSession } from '@/features/auth/session';

export default function MainLayout() {
  const status = useSession((s) => s.status);
  if (status === 'signedOut') return <Redirect href="/welcome" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
