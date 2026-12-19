import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getCoachAdvice } from './coach.ts';
import { dateKey } from '../utils/date.ts';

const profile = {
  name: 'Тест',
  goal: 'recomp',
  heightCm: 175,
  targetKcal: 2200,
  targetProtein: 140,
  targetFat: 70,
  targetCarbs: 250,
  weeklyWorkouts: 3,
};

let seq = 0;
const uid = () => `id-${(seq += 1)}`;

const workout = (date) => ({
  id: uid(),
  date,
  name: 'Тест',
  exercises: [],
  completed: true,
  startedAt: 0,
});

const meal = (kcal, protein, date = dateKey()) => ({
  id: uid(),
  date,
  mealType: 'lunch',
  name: 'Тест',
  kcal,
  protein,
  fat: 10,
  carbs: 30,
});

describe('AI-тренер (правила)', () => {
  it('пропонує старт, коли цього тижня немає тренувань', () => {
    const advice = getCoachAdvice({ profile, meals: [], workouts: [], weights: [] });
    assert.equal(advice.headline.key, 'coach.headlineStart');
    assert.equal(advice.tag.key, 'coach.tagStart');
    assert.equal(advice.tips.length, 3);
  });

  it('вітає, коли тижнева ціль виконана', () => {
    const advice = getCoachAdvice({
      profile,
      meals: [],
      workouts: [workout(dateKey()), workout(dateKey()), workout(dateKey())],
      weights: [],
    });
    assert.equal(advice.headline.key, 'coach.headlineDone');
  });

  it('підказує про білок, якщо його замало', () => {
    const advice = getCoachAdvice({
      profile,
      meals: [meal(1500, 20)],
      workouts: [],
      weights: [],
    });
    assert.ok(advice.tips.some((tip) => tip.key === 'coach.lowProtein'));
  });

  it('коментує динаміку ваги під ціль', () => {
    const advice = getCoachAdvice({
      profile: { ...profile, goal: 'cut' },
      meals: [],
      workouts: [workout(dateKey()), workout(dateKey()), workout(dateKey())],
      weights: [
        { id: uid(), date: '2026-11-01', kg: 80 },
        { id: uid(), date: '2026-12-01', kg: 79 },
      ],
    });
    const weightTip = advice.tips.find((tip) => tip.key === 'coach.cutLosing');
    assert.ok(weightTip);
    assert.equal(weightTip.params.d, '1.0');
  });

  it('детермінований для однакового seed', () => {
    const input = { profile, meals: [], workouts: [], weights: [], seed: 7 };
    assert.deepEqual(getCoachAdvice(input), getCoachAdvice(input));
  });
});
