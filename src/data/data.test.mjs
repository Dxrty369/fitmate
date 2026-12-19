import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { EXERCISES, SECONDARY_MUSCLES } from './exercises.ts';
import { FOODS } from './foods.ts';
import { MEAL_PLANS } from './mealPlans.ts';
import { MUSCLE_TARGETS } from './muscleRegions.ts';
import { WORKOUT_PLANS } from './workoutPlans.ts';

describe('цілісність даних', () => {
  it('має унікальні id вправ', () => {
    const ids = EXERCISES.map((e) => e.id);
    assert.equal(new Set(ids).size, ids.length);
  });

  it('кожна вправа має техніку та пораду', () => {
    for (const ex of EXERCISES) {
      assert.ok(ex.steps.length >= 2, `${ex.id}: мало кроків`);
      assert.ok(ex.tip.trim().length > 0, `${ex.id}: немає поради`);
    }
  });

  it("допоміжні мʼязи посилаються на існуючі вправи та групи", () => {
    const ids = new Set(EXERCISES.map((e) => e.id));
    const muscles = new Set(Object.keys(MUSCLE_TARGETS));
    for (const [id, list] of Object.entries(SECONDARY_MUSCLES)) {
      assert.ok(ids.has(id), `невідома вправа: ${id}`);
      for (const m of list) assert.ok(muscles.has(m), `невідомий м'яз: ${m}`);
    }
  });

  it("карта мʼязів покриває всі групи", () => {
    assert.equal(Object.keys(MUSCLE_TARGETS).length, 8);
    for (const [group, regions] of Object.entries(MUSCLE_TARGETS)) {
      assert.ok(regions.length > 0, `${group}: порожній список зон`);
    }
  });

  it('плани тренувань посилаються на існуючі вправи', () => {
    const ids = new Set(EXERCISES.map((e) => e.id));
    for (const plan of WORKOUT_PLANS) {
      assert.ok(plan.exercises.length > 0, `${plan.id}: порожній план`);
      for (const pe of plan.exercises) {
        assert.ok(ids.has(pe.exerciseId), `${plan.id}: невідома вправа ${pe.exerciseId}`);
        assert.ok(pe.sets > 0);
      }
    }
  });

  it('плани харчування мають валідні прийоми їжі', () => {
    const types = new Set(['breakfast', 'lunch', 'dinner', 'snack']);
    for (const plan of MEAL_PLANS) {
      assert.ok(plan.meals.length > 0);
      for (const m of plan.meals) {
        assert.ok(types.has(m.mealType), `${plan.id}: невідомий тип ${m.mealType}`);
        assert.ok(m.kcal > 0);
      }
    }
  });

  it('продукти мають унікальні id та невід\'ємні макроси', () => {
    const ids = FOODS.map((f) => f.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const f of FOODS) {
      assert.ok(f.kcal100 >= 0 && f.protein100 >= 0 && f.fat100 >= 0 && f.carbs100 >= 0);
      assert.ok(f.defaultGrams > 0);
    }
  });
});
