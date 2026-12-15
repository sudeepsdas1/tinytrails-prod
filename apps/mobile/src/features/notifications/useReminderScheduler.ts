import { useEffect } from 'react';
import { useReminder } from '@/features/profiles/hooks';
import { scheduleDailyReminder } from './reminder';

/**
 * Keeps the phone's daily reminder in step with the saved settings. Runs quietly at start and
 * never asks for permission; asking happens on the Grown-ups screen when a parent turns it on.
 */
export function useReminderScheduler(): void {
  const { data } = useReminder();
  const enabled = data?.enabled;
  const time = data?.local_time;
  useEffect(() => {
    if (enabled === undefined || time === undefined) return;
    void scheduleDailyReminder(enabled, time.slice(0, 5), 127, false).catch(() => undefined);
  }, [enabled, time]);
}
