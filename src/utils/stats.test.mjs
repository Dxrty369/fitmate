import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { addDays, dateKey } from './date.ts';
import {
  avg,
  round,
  sumMacros,
  workoutSets,
  workoutStreak,
  workoutsThisWeek,
  workoutVolume,
} from './stats.ts';

let seq = 0;
const uid = () => `id-${(seq += 1)}`;

const meal = (kcal, protein, fat, carbs, date = '2026-12-19') => ({
  id: uid(),
  date,
  mealType: 'lunch',
  name: 'Тест',
  kcal,
  protein,
  fat,
  carbs,
});

const set = (weight, reps, done) => ({ id: uid(), weight, reps, done });

const workout = (date, sets) => ({
  id: uid(),
  date,
  name: 'Тест',
  exercises: [{ id: uid(), exerciseId: 'squat', name: 'Присідання', muscle: 'Ноги', sets }],
  completed: true,
  startedAt: 0,
});

describe('stats utils', () => {
  it('підсумовує макроси', () => {
    const total = sumMacros([meal(500, 30, 20, 40), meal(300, 20, 10, 30)]);
    assert.deepEqual(total, { kcal: 800, protein: 50, fat: 30, carbs: 70 });
  });

  it('рахує обсяг лише виконаних сетів', () => {
    const w = workout(dateKey(), [set(60, 10, true), set(60, 8, false), set(100, 5, true)]);
    assert.equal(workoutVolume(w), 60 * 10 + 100 * 5);
    assert.equal(workoutSets(w), 2);
  });

  it('фільтрує тренування поточного тижня', () => {
    const list = [workout(dateKey(), []), workout(addDays(dateKey(), -8), [])];
    assert.equal(workoutsThisWeek(list).length, 1);
  });

  it('рахує серію днів поспіль', () => {
    const today = dateKey();
    assert.equal(
      workoutStreak([
        workout(today, []),
        workout(addDays(today, -1), []),
        workout(addDays(today, -2), []),
      ]),
      3,
    );
    // серія може починатися з учора
    assert.equal(workoutStreak([workout(addDays(today, -1), []), workout(addDays(today, -2), [])]), 2);
    // розрив
    assert.equal(workoutStreak([workout(today, []), workout(addDays(today, -2), [])]), 1);
    assert.equal(workoutStreak([]), 0);
  });

  it('рахує середнє та округлення', () => {
    assert.equal(avg([]), 0);
    assert.equal(avg([2, 4]), 3);
    assert.equal(round(1.2345, 2), 1.23);
    assert.equal(round(1.5), 2);
  });
});
