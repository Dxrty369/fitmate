import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  activityFactor,
  basalMetabolicRate,
  maintenanceKcal,
  targetsForGoal,
} from './calories.ts';

const base = { heightCm: 175, weightKg: 70, age: 30, sex: 'male', weeklyWorkouts: 4 };

describe('калорії', () => {
  it('рахує BMR за Mifflin-St Jeor', () => {
    assert.equal(basalMetabolicRate(base), 1648.75);
    assert.equal(basalMetabolicRate({ ...base, sex: 'female' }), 1482.75);
  });

  it('активність зростає з кількістю тренувань', () => {
    assert.ok(activityFactor(2) < activityFactor(4));
    assert.ok(activityFactor(4) < activityFactor(6));
    assert.ok(activityFactor(6) < activityFactor(7));
    assert.equal(maintenanceKcal(base), basalMetabolicRate(base) * activityFactor(4));
  });

  it('дефіцит < підтримка < профіцит, білок найвищий на схудненні', () => {
    const cut = targetsForGoal('cut', base);
    const recomp = targetsForGoal('recomp', base);
    const bulk = targetsForGoal('bulk', base);
    assert.ok(cut.kcal < recomp.kcal);
    assert.ok(recomp.kcal < bulk.kcal);
    assert.ok(cut.protein > bulk.protein);
  });

  it('макроси збігаються з калоріями', () => {
    for (const goal of ['cut', 'recomp', 'bulk']) {
      const t = targetsForGoal(goal, base);
      const kcal = t.protein * 4 + t.fat * 9 + t.carbs * 4;
      assert.ok(Math.abs(kcal - t.kcal) <= 20, `${goal}: ${kcal} vs ${t.kcal}`);
    }
  });

  it('не опускає калорії нижче 1200', () => {
    const tiny = { heightCm: 140, weightKg: 35, age: 80, sex: 'female', weeklyWorkouts: 1 };
    assert.ok(targetsForGoal('cut', tiny).kcal >= 1200);
  });
});
