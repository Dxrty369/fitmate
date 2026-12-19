import type { FoodItem } from '../types';

export interface OffProduct {
  code?: string;
  product_name?: string;
  brands?: string;
  image_url?: string;
  nutriments?: Record<string, number | string | undefined>;
}

interface OffResponse {
  status?: number;
  product?: OffProduct;
}

const num = (v: unknown): number => {
  const x = typeof v === 'string' ? parseFloat(v) : typeof v === 'number' ? v : NaN;
  return Number.isFinite(x) ? x : 0;
};

/** Перетворює продукт Open Food Facts у FoodItem (макроси на 100 г). */
export function parseOffProduct(
  product: OffProduct,
  fallbackName: string,
): FoodItem | null {
  const n = product.nutriments ?? {};
  const kcal = num(n['energy-kcal_100g']);
  const protein = num(n['proteins_100g']);
  const fat = num(n['fat_100g']);
  const carbs = num(n['carbohydrates_100g']);
  if (kcal <= 0 && protein <= 0 && fat <= 0 && carbs <= 0) return null;

  const name =
    [product.brands, product.product_name].filter(Boolean).join(' · ') || fallbackName;

  return {
    id: `off-${product.code ?? name}`,
    name,
    kcal100: Math.round(kcal),
    protein100: Math.round(protein * 10) / 10,
    fat100: Math.round(fat * 10) / 10,
    carbs100: Math.round(carbs * 10) / 10,
    defaultGrams: 100,
    imageUrl: product.image_url,
    source: 'off',
  };
}

const OFF_HEADERS = { 'User-Agent': 'FitMate/1.0 (Expo)' };

/**
 * Шукає продукт за штрихкодом у відкритій базі Open Food Facts.
 * Повертає null, якщо продукт не знайдено або немає макросів.
 */
export async function fetchFromOpenFoodFacts(
  barcode: string,
  fallbackName: string,
  signal?: AbortSignal,
): Promise<FoodItem | null> {
  const url =
    `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json` +
    '?fields=code,product_name,brands,image_url,nutriments';
  const res = await fetch(url, { headers: OFF_HEADERS, signal });
  if (!res.ok) return null;

  const data = (await res.json()) as OffResponse;
  return data.product ? parseOffProduct(data.product, fallbackName) : null;
}

/** Пошук продуктів Open Food Facts за назвою. */
export async function searchOpenFoodFacts(
  query: string,
  signal?: AbortSignal,
): Promise<FoodItem[]> {
  const url =
    'https://world.openfoodfacts.org/cgi/search.pl' +
    `?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1` +
    '&page_size=10&fields=code,product_name,brands,image_url,nutriments';
  const res = await fetch(url, { headers: OFF_HEADERS, signal });
  if (!res.ok) return [];
  const data = (await res.json()) as { products?: OffProduct[] };
  return (data.products ?? [])
    .map((p) => parseOffProduct(p, ''))
    .filter((item): item is FoodItem => item !== null);
}
