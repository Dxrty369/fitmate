import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { MUSCLE_LABELS, pt, uk } from './translations.ts';

describe('i18n', () => {
  it('pt має всі ключі uk і всі значення непорожні', () => {
    for (const key of Object.keys(uk)) {
      assert.ok(
        typeof pt[key] === 'string' && pt[key].trim().length > 0,
        `відсутній переклад: ${key}`,
      );
    }
  });

  it('pt не містить кирилиці', () => {
    const cyrillic = /[а-яіїєґ]/i;
    for (const [key, value] of Object.entries(pt)) {
      assert.ok(!cyrillic.test(value), `кирилиця в pt.${key}: ${value}`);
    }
  });

  it('підписи мʼязів є для обох мов', () => {
    for (const lang of ['uk', 'pt']) {
      assert.equal(Object.keys(MUSCLE_LABELS[lang]).length, 8);
    }
  });
});
