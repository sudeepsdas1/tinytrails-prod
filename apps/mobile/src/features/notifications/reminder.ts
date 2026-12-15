import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const CHANNEL = 'daily-reminder';
const KIND = 'daily-reminder';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

/** "18:30" -> { hour: 18, minute: 30 } */
export function parseTime(value: string): { hour: number; minute: number } {
  const [h = 18, m = 0] = value.split(':').map(Number);
  return { hour: Math.min(23, Math.max(0, h)), minute: Math.min(59, Math.max(0, m)) };
}

/** days_mask bit 0 = Sunday ... bit 6 = Saturday (127 = every day). Returns Expo weekdays 1 (Sunday) to 7. */
export function weekdaysFromMask(mask: number): number[] {
  return [0, 1, 2, 3, 4, 5, 6].filter((i) => (mask & (1 << i)) !== 0).map((i) => i + 1);
}

export async function ensureReminderPermission(ask = true): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!ask || !current.canAskAgain) return false;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/**
 * Replaces the daily reminder with one at the parent's chosen time. A local notification: it works
 * offline and needs no server. The text never includes a child's name.
 */
export async function scheduleDailyReminder(
  enabled: boolean,
  localTime: string,
  daysMask = 127,
  askPermission = true,
): Promise<'scheduled' | 'off' | 'no-permission'> {
  const existing = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    existing
      .filter((n) => n.content.data?.kind === KIND)
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  );
  if (!enabled) return 'off';
  if (!(await ensureReminderPermission(askPermission))) return 'no-permission';
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Daily reminder',
      // eslint-disable-next-line import/namespace
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const { hour, minute } = parseTime(localTime);
  const days = weekdaysFromMask(daysMask);
  await Promise.all(
    days.map((weekday) =>
      Notifications.scheduleNotificationAsync({
        content: {
          title: 'Tiny Trails',
          body: "Today's little adventure is ready. A few minutes together?",
          data: { kind: KIND },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday,
          hour,
          minute,
          channelId: CHANNEL,
        },
      }),
    ),
  );
  return 'scheduled';
}
