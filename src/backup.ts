import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import type { MealEntry, Profile, WeightEntry, WorkoutSession } from './types';
import { dateKey } from './utils/date';

export interface BackupData {
  app: 'fitmate';
  version: 1;
  exportedAt: string;
  profile: Profile;
  meals: MealEntry[];
  workouts: WorkoutSession[];
  weights: WeightEntry[];
  activeWorkout: WorkoutSession | null;
}

export type ImportResult = 'imported' | 'canceled' | 'invalid';

export type PickBackupResult = BackupData | 'invalid' | null;

/** Записує бекап у кеш і відкриває системний share-шит. false — якщо поширення недоступне. */
export async function shareBackup(data: BackupData, dialogTitle: string): Promise<boolean> {
  const available = await Sharing.isAvailableAsync();
  if (!available) return false;

  const file = new File(Paths.cache, `fitmate-backup-${dateKey()}.json`);
  file.create({ overwrite: true, intermediates: true });
  await file.write(JSON.stringify(data, null, 2));

  await Sharing.shareAsync(file.uri, {
    mimeType: 'application/json',
    dialogTitle,
    UTI: 'public.json',
  });
  return true;
}

/** Відкриває системний вибір файлу: валідний бекап, 'invalid' або null (скасовано). */
export async function pickBackup(): Promise<PickBackupResult> {
  const result = await DocumentPicker.getDocumentAsync({
    type: 'application/json',
    copyToCacheDirectory: true,
    multiple: false,
  });
  if (result.canceled || !result.assets?.[0]) return null;

  try {
    const file = new File(result.assets[0].uri);
    const parsed: unknown = JSON.parse(file.textSync());
    return isBackup(parsed) ? parsed : 'invalid';
  } catch {
    return 'invalid';
  }
}

function isBackup(value: unknown): value is BackupData {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    v.app === 'fitmate' &&
    typeof v.profile === 'object' &&
    v.profile !== null &&
    Array.isArray(v.meals) &&
    Array.isArray(v.workouts) &&
    Array.isArray(v.weights)
  );
}
