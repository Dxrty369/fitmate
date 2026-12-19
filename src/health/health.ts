import { Platform } from 'react-native';
import { storage } from '../storage';

type HealthConnectApi = typeof import('react-native-health-connect');
type HealthKitApi = typeof import('@kingstinct/react-native-healthkit');

const SYNC_KEY = 'fitmate.health-sync.v1';

function loadHealthConnect(): HealthConnectApi | null {
  if (Platform.OS !== 'android') return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('react-native-health-connect') as HealthConnectApi;
  } catch {
    // нативний модуль відсутній (Expo Go)
    return null;
  }
}

function loadHealthKit(): HealthKitApi | null {
  if (Platform.OS !== 'ios') return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('@kingstinct/react-native-healthkit') as HealthKitApi;
  } catch {
    return null;
  }
}

export async function isHealthSyncEnabled(): Promise<boolean> {
  return (await storage.get<boolean>(SYNC_KEY)) === true;
}

export async function setHealthSyncEnabled(on: boolean): Promise<void> {
  await storage.set(SYNC_KEY, on);
}

/** Чи доступна інтеграція зі здоров'ям на цьому пристрої (false в Expo Go). */
export async function isHealthAvailable(): Promise<boolean> {
  const hc = loadHealthConnect();
  if (hc) {
    try {
      return await hc.initialize();
    } catch {
      return false;
    }
  }
  return loadHealthKit() !== null;
}

/** Запитує доступ до ваги й тренувань. true, якщо користувач надав запис. */
export async function requestHealthPermissions(): Promise<boolean> {
  const hc = loadHealthConnect();
  if (hc) {
    try {
      if (!(await hc.initialize())) return false;
      await hc.requestPermission([
        { accessType: 'read', recordType: 'Weight' },
        { accessType: 'write', recordType: 'Weight' },
        { accessType: 'read', recordType: 'ExerciseSession' },
        { accessType: 'write', recordType: 'ExerciseSession' },
      ]);
      const granted = await hc.getGrantedPermissions();
      return granted.some((p) => p.recordType === 'Weight' && p.accessType === 'write');
    } catch {
      return false;
    }
  }

  const hk = loadHealthKit();
  if (!hk) return false;
  try {
    return await hk.requestAuthorization({
      toShare: ['HKQuantityTypeIdentifierBodyMass', 'HKWorkoutTypeIdentifier'],
      toRead: ['HKQuantityTypeIdentifierBodyMass'],
    });
  } catch {
    return false;
  }
}

export async function saveWeightToHealth(kg: number, at: Date = new Date()): Promise<boolean> {
  const hc = loadHealthConnect();
  if (hc) {
    try {
      if (!(await hc.initialize())) return false;
      await hc.insertRecords([
        {
          recordType: 'Weight',
          weight: { value: kg, unit: 'kilograms' },
          time: at.toISOString(),
        },
      ]);
      return true;
    } catch {
      return false;
    }
  }

  const hk = loadHealthKit();
  if (!hk) return false;
  try {
    await hk.saveQuantitySample('HKQuantityTypeIdentifierBodyMass', 'kg', kg, at, at);
    return true;
  } catch {
    return false;
  }
}

export async function saveWorkoutToHealth(workout: {
  name: string;
  startedAt: number;
  finishedAt: number;
}): Promise<boolean> {
  const start = new Date(workout.startedAt);
  const end = new Date(workout.finishedAt);
  if (end <= start) return false;

  const hc = loadHealthConnect();
  if (hc) {
    try {
      if (!(await hc.initialize())) return false;
      await hc.insertRecords([
        {
          recordType: 'ExerciseSession',
          exerciseType: hc.ExerciseType.STRENGTH_TRAINING,
          title: workout.name,
          startTime: start.toISOString(),
          endTime: end.toISOString(),
        },
      ]);
      return true;
    } catch {
      return false;
    }
  }

  const hk = loadHealthKit();
  if (!hk) return false;
  try {
    // WorkoutActivityType.traditionalStrengthTraining = 50 (не експортується з пакета)
    const activityType = 50 as Parameters<HealthKitApi['saveWorkoutSample']>[0];
    await hk.saveWorkoutSample(activityType, [], start, end);
    return true;
  } catch {
    return false;
  }
}

/** Записує вагу в сховище здоров'я, якщо синхронізація увімкнена. */
export async function syncWeightToHealth(kg: number): Promise<void> {
  if (await isHealthSyncEnabled()) await saveWeightToHealth(kg);
}

/** Записує тренування в сховище здоров'я, якщо синхронізація увімкнена. */
export async function syncWorkoutToHealth(workout: {
  name: string;
  startedAt: number;
  finishedAt: number;
}): Promise<void> {
  if (await isHealthSyncEnabled()) await saveWorkoutToHealth(workout);
}
