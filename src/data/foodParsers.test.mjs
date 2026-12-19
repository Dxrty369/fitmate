import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  makeFood,
  parseEdamamFood,
  parseNutritionixFood,
  parseSpoonacularProduct,
  parseUsdaFood,
} from './foodParsers.ts';

describe('парсери харчових API', () => {
  it('відкидає продукти без назви чи макросів', () => {
    assert.equal(makeFood('x', '  ', { kcal: 100, protein: 1, fat: 1, carbs: 1 }), null);
    assert.equal(makeFood('x', 'Test', { kcal: 0, protein: 0, fat: 0, carbs: 0 }), null);
  });

  it('USDA: макроси на 100 г і назва з брендом', () => {
    const item = parseUsdaFood({
      fdcId: 123,
      description: 'Greek Yogurt',
      brandOwner: 'Acme',
      foodNutrients: [
        { nutrientId: 1008, value: 97 },
        { nutrientId: 1003, value: 9 },
        { nutrientId: 1004, value: 5 },
        { nutrientId: 1005, value: 3.6 },
      ],
    });
    assert.equal(item.id, 'usda-123');
    assert.equal(item.name, 'Acme · Greek Yogurt');
    assert.equal(item.kcal100, 97);
    assert.equal(item.protein100, 9);
    assert.equal(item.fat100, 5);
    assert.equal(item.carbs100, 3.6);
  });

  it('Nutritionix: масштабує з ваги порції', () => {
    const item = parseNutritionixFood({
      food_name: 'Egg',
      serving_weight_grams: 60,
      nf_calories: 155,
      nf_protein: 13,
      nf_total_fat: 11,
      nf_total_carbohydrate: 1.1,
    });
    assert.equal(item.kcal100, 258);
    assert.equal(item.protein100, 21.7);
    assert.equal(item.fat100, 18.3);
    assert.equal(item.carbs100, 1.8);
  });

  it('Edamam: макроси на 100 г', () => {
    const item = parseEdamamFood({
      food: { label: 'Banana', nutrients: { ENERC_KCAL: 89, PROCNT: 1.1, FAT: 0.3, CHOCDF: 22.8 } },
    });
    assert.equal(item.name, 'Banana');
    assert.equal(item.kcal100, 89);
    assert.equal(item.protein100, 1.1);
    assert.equal(item.fat100, 0.3);
    assert.equal(item.carbs100, 22.8);
  });

  it('Spoonacular: розбирає nutrients за назвами', () => {
    const item = parseSpoonacularProduct({
      id: 7,
      title: 'Oat Milk',
      nutrition: {
        nutrients: [
          { name: 'Calories', amount: 45 },
          { name: 'Protein', amount: 1 },
          { name: 'Fat', amount: 1.5 },
          { name: 'Carbohydrates', amount: 6.7 },
        ],
      },
    });
    assert.equal(item.id, 'spoonacular-7');
    assert.equal(item.name, 'Oat Milk');
    assert.equal(item.kcal100, 45);
    assert.equal(item.protein100, 1);
    assert.equal(item.fat100, 1.5);
    assert.equal(item.carbs100, 6.7);
  });
});
