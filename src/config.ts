import Constants from 'expo-constants';

/**
 * Ключі зовнішніх харчових API.
 *
 * Значення беруться зі змінних оточення EXPO_PUBLIC_* (вбудовуються Metro при збірці)
 * або з `expo.extra` у app.json. Порожнє значення = джерело вимкнене.
 */
const extra = (Constants.expoConfig?.extra ?? {}) as Record<string, unknown>;

function pick(envValue: string | undefined, extraKey: string): string {
  const fromEnv = envValue?.trim();
  if (fromEnv) return fromEnv;
  const fromExtra = extra[extraKey];
  return typeof fromExtra === 'string' ? fromExtra.trim() : '';
}

export const FOOD_APIS = {
  usda: pick(process.env.EXPO_PUBLIC_USDA_API_KEY, 'usdaApiKey'),
  nutritionixAppId: pick(process.env.EXPO_PUBLIC_NUTRITIONIX_APP_ID, 'nutritionixAppId'),
  nutritionixAppKey: pick(process.env.EXPO_PUBLIC_NUTRITIONIX_APP_KEY, 'nutritionixAppKey'),
  edamamAppId: pick(process.env.EXPO_PUBLIC_EDAMAM_APP_ID, 'edamamAppId'),
  edamamAppKey: pick(process.env.EXPO_PUBLIC_EDAMAM_APP_KEY, 'edamamAppKey'),
  spoonacularKey: pick(process.env.EXPO_PUBLIC_SPOONACULAR_API_KEY, 'spoonacularKey'),
} as const;
