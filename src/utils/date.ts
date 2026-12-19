import {
  MONTHS_FULL,
  MONTHS_SHORT,
  WEEKDAYS_FULL,
  WEEKDAYS_SHORT,
  type Language,
} from '../i18n/translations';

export function dateKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(key: string, delta: number): string {
  const d = parseDateKey(key);
  d.setDate(d.getDate() + delta);
  return dateKey(d);
}

export function shortDate(key: string, lang: Language = 'uk'): string {
  const d = parseDateKey(key);
  return `${d.getDate()} ${MONTHS_SHORT[lang][d.getMonth()]}`;
}

export function weekdayShort(key: string, lang: Language = 'uk'): string {
  return WEEKDAYS_SHORT[lang][parseDateKey(key).getDay()];
}

export function todayLabel(lang: Language = 'uk'): string {
  const d = new Date();
  if (lang === 'pt') {
    return `${WEEKDAYS_FULL.pt[d.getDay()]}, ${d.getDate()} de ${MONTHS_FULL.pt[d.getMonth()]}`;
  }
  return `${WEEKDAYS_FULL.uk[d.getDay()]}, ${d.getDate()} ${MONTHS_FULL.uk[d.getMonth()]}`;
}

/** Понеділок поточного тижня у форматі YYYY-MM-DD. */
export function startOfWeekKey(from: Date = new Date()): string {
  const d = new Date(from);
  const day = d.getDay(); // 0 = неділя
  const diff = (day + 6) % 7;
  d.setDate(d.getDate() - diff);
  return dateKey(d);
}

export function lastNDays(n: number): string[] {
  const today = dateKey();
  const days: string[] = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    days.push(addDays(today, -i));
  }
  return days;
}

export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${m}:${String(s).padStart(2, '0')}`;
}
