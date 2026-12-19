import AsyncStorage from '@react-native-async-storage/async-storage';

export const KEYS = {
  profile: 'fitmate.profile.v1',
  meals: 'fitmate.meals.v1',
  workouts: 'fitmate.workouts.v1',
  weights: 'fitmate.weights.v1',
  activeWorkout: 'fitmate.active-workout.v1',
  reminders: 'fitmate.reminders.v1',
} as const;

export const storage = {
  async get<T>(key: string): Promise<T | null> {
    try {
      const raw = await AsyncStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  },
  async set(key: string, value: unknown): Promise<void> {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch {
      // зберігання не критичне для роботи UI
    }
  },
  async remove(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch {
      // ignore
    }
  },
};
