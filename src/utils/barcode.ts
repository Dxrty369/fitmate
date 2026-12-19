/** Утиліти для EAN/UPC/GTIN штрихкодів. */

/** Прибирає все, крім цифр. */
const digits = (code: string) => code.replace(/\D/g, '');

/**
 * Розгортає UPC-E (8 цифр: NS + 6 даних + контрольна) у UPC-A (12 цифр).
 * Повертає null, якщо код не схожий на UPC-E або контрольна цифра не збігається
 * (тоді 8-значний код слід трактувати як EAN-8).
 */
export function upcEToUpcA(code: string): string | null {
  const c = digits(code);
  if (c.length !== 8) return null;
  const d = c.split('').map(Number);
  const [ns, d1, d2, d3, d4, d5, d6, check] = d;
  if (ns !== 0 && ns !== 1) return null;

  let body: string;
  if (d6 <= 2) body = `${ns}${d1}${d2}${d6}0000${d3}${d4}${d5}`;
  else if (d6 === 3) body = `${ns}${d1}${d2}${d3}00000${d4}${d5}`;
  else if (d6 === 4) body = `${ns}${d1}${d2}${d3}${d4}00000${d5}`;
  else body = `${ns}${d1}${d2}${d3}${d4}${d5}0000${d6}`;

  const upcA = `${body}${check}`;
  return checkDigit(upcA) === check ? upcA : null;
}

/** Контрольна цифра для GTIN будь-якої довжини (8/12/13/14). */
export function checkDigit(code: string): number {
  const c = digits(code).slice(0, -1);
  let sum = 0;
  for (let i = 0; i < c.length; i += 1) {
    const digit = Number(c[c.length - 1 - i]);
    sum += digit * (i % 2 === 0 ? 3 : 1);
  }
  return (10 - (sum % 10)) % 10;
}

/** Чи валідний EAN-8/UPC-A/EAN-13/GTIN-14 (довжина + контрольна цифра). */
export function isValidBarcode(code: string): boolean {
  const c = digits(code);
  if (![8, 12, 13, 14].includes(c.length)) return false;
  return checkDigit(c) === Number(c[c.length - 1]);
}

/**
 * Нормалізує відсканований код для пошуку: розгортає UPC-E до UPC-A,
 * відкидає невалідні коди.
 */
export function normalizeBarcode(code: string): string | null {
  let c = digits(code);
  if (c.length === 8 && (c.startsWith('0') || c.startsWith('1'))) {
    c = upcEToUpcA(c) ?? c;
  }
  return isValidBarcode(c) ? c : null;
}

/** Доповнює код нулями зліва до GTIN-13 (як вимагає більшість API). */
export function gtin13(code: string): string {
  return digits(code).padStart(13, '0').slice(-13);
}
