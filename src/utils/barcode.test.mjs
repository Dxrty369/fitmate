import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  checkDigit,
  gtin13,
  isValidBarcode,
  normalizeBarcode,
  upcEToUpcA,
} from './barcode.ts';

describe('штрихкоди', () => {
  it('рахує контрольну цифру', () => {
    assert.equal(checkDigit('036000291452'), 2);
    assert.equal(checkDigit('4006381333931'), 1);
  });

  it('валідує EAN-8, UPC-A та EAN-13', () => {
    assert.ok(isValidBarcode('96385074'));
    assert.ok(isValidBarcode('036000291452'));
    assert.ok(isValidBarcode('4006381333931'));
    assert.ok(!isValidBarcode('4006381333932'));
    assert.ok(!isValidBarcode('12345'));
  });

  it('розгортає UPC-E у UPC-A', () => {
    // UPC-E 04252614 (NS 0) = UPC-A 042100005264
    assert.equal(upcEToUpcA('04252614'), '042100005264');
    assert.equal(upcEToUpcA('12345678'), null);
    assert.equal(upcEToUpcA('96385074'), null); // NS 9 не буває в UPC-E
  });

  it('не плутає EAN-8 з UPC-E, якщо контрольна цифра не збігається', () => {
    // 8-значний код, чия контрольна цифра збігається з розгорнутим UPC-A,
    // нерозрізненний від UPC-E - трактуємо як UPC-E (як і більшість сканерів).
    assert.equal(upcEToUpcA('01234565'), '012345000065');
    // типовий EAN-8 лишається EAN-8
    assert.equal(normalizeBarcode('96385074'), '96385074');
  });

  it('нормалізує та відкидає невалідні коди', () => {
    assert.equal(normalizeBarcode('04252614'), '042100005264');
    assert.equal(normalizeBarcode('4-006381-333931'), '4006381333931');
    assert.equal(normalizeBarcode('4006381333932'), null);
  });

  it('доповнює до GTIN-13', () => {
    assert.equal(gtin13('036000291452'), '0036000291452');
    assert.equal(gtin13('4006381333931'), '4006381333931');
  });
});
