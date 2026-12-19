import type { FoodItem, FoodSourceId } from '../types';
import { CIQUAL } from './national/ciqual';
import { FRIDA } from './national/frida';
import { TACO } from './national/taco';

/** [назва, ккал, білки, жири, вуглеводи] на 100 г. */
export type NationalRow = [string, number, number, number, number];

export type NationalTableId = Extract<FoodSourceId, 'taco' | 'ciqual' | 'frida'>;

export interface NationalTable {
  id: NationalTableId;
  label: string;
  region: string;
  license: string;
  rows: NationalRow[];
}

export const NATIONAL_TABLES: NationalTable[] = [
  {
    id: 'taco',
    label: 'TACO',
    region: 'Brasil',
    license: 'NEPA/UNICAMP, 4ª ed. (2011)',
    rows: TACO,
  },
  {
    id: 'ciqual',
    label: 'Ciqual',
    region: 'France',
    license: 'ANSES · Licence Ouverte',
    rows: CIQUAL,
  },
  {
    id: 'frida',
    label: 'Frida',
    region: 'Danmark',
    license: 'DTU Fødevareinstituttet · CC BY 4.0',
    rows: FRIDA,
  },
];

/** Пошук за назвою в національних таблицях (офлайн). */
export function searchNationalTables(query: string, limit = 15): FoodItem[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const results: FoodItem[] = [];
  for (const table of NATIONAL_TABLES) {
    for (const [name, kcal, protein, fat, carbs] of table.rows) {
      if (!name.toLowerCase().includes(q)) continue;
      results.push({
        id: `nat-${table.id}-${name}`,
        name,
        kcal100: kcal,
        protein100: protein,
        fat100: fat,
        carbs100: carbs,
        defaultGrams: 100,
        source: table.id,
      });
      if (results.length >= limit) return results;
    }
  }
  return results;
}
