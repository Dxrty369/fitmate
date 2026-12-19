import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  addDays,
  dateKey,
  formatDuration,
  lastNDays,
  parseDateKey,
  shortDate,
  startOfWeekKey,
  weekdayShort,
} from './date.ts';

describe('date utils', () => {
  it('форматує та парсить ключі дат у зворотному напрямку', () => {
    const key = '2026-12-19';
    assert.equal(dateKey(parseDateKey(key)), key);
  });

  it('додає дні через межі місяців і років', () => {
    assert.equal(addDays('2026-01-31', 1), '2026-02-01');
    assert.equal(addDays('2026-03-01', -1), '2026-02-28');
    assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  });

  it('знаходить понеділок поточного тижня', () => {
    // 19 грудня 2026 — субота
    assert.equal(startOfWeekKey(new Date(2026, 11, 19)), '2026-12-14');
    assert.equal(startOfWeekKey(new Date(2026, 11, 14)), '2026-12-14');
    assert.equal(startOfWeekKey(new Date(2026, 11, 20)), '2026-12-14');
  });

  it('повертає останні N днів за зростанням, закінчуючи сьогодні', () => {
    const days = lastNDays(3);
    assert.equal(days.length, 3);
    assert.equal(days[2], dateKey());
    assert.equal(days[0], addDays(dateKey(), -2));
  });

  it('форматує тривалість', () => {
    assert.equal(formatDuration(65_000), '1:05');
    assert.equal(formatDuration(3_665_000), '1:01:05');
    assert.equal(formatDuration(-5), '0:00');
  });

  it('форматує короткі дати та дні тижня', () => {
    assert.equal(shortDate('2026-12-19'), '19 гру');
    assert.equal(weekdayShort('2026-12-19'), 'Сб');
    assert.equal(weekdayShort('2026-12-14'), 'Пн');
  });
});
