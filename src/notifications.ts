import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { TRANSLATIONS, type Language } from './i18n/translations';

export interface ReminderSettings {
  workoutEnabled: boolean;
  workoutHour: number;
  workoutMinute: number;
  mealEnabled: boolean;
  mealHour: number;
  mealMinute: number;
}

export const DEFAULT_REMINDERS: ReminderSettings = {
  workoutEnabled: false,
  workoutHour: 18,
  workoutMinute: 0,
  mealEnabled: false,
  mealHour: 12,
  mealMinute: 30,
};

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/** Запитує дозвіл на сповіщення (і створює Android-канал). true — якщо дозволено. */
export async function ensureNotificationPermission(lang: Language = 'uk'): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('reminders', {
      name: TRANSLATIONS[lang]['notif.channel'],
      // AndroidImportance реекспортується через `export *`, тому import/namespace не бачить його
      // eslint-disable-next-line import/namespace
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/** Переплановує щоденні нагадування під поточні налаштування та мову. */
export async function syncReminders(
  settings: ReminderSettings,
  lang: Language = 'uk',
): Promise<void> {
  const tr = TRANSLATIONS[lang];
  await Notifications.cancelAllScheduledNotificationsAsync();

  if (settings.workoutEnabled) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: tr['notif.workoutTitle'],
        body: tr['notif.workoutBody'],
        data: { url: '/workout' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: settings.workoutHour,
        minute: settings.workoutMinute,
      },
    });
  }

  if (settings.mealEnabled) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: tr['notif.mealTitle'],
        body: tr['notif.mealBody'],
        data: { url: '/nutrition' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: settings.mealHour,
        minute: settings.mealMinute,
      },
    });
  }
}
