import type { MealPlan } from '../types';

export const MEAL_PLANS: MealPlan[] = [
  {
    id: 'balanced-day',
    title: 'Збалансований день',
    tag: 'Підтримка',
    kcal: 2050,
    protein: 130,
    fat: 65,
    carbs: 230,
    meals: [
      { mealType: 'breakfast', name: 'Вівсянка з бананом та мигдалем', kcal: 480, protein: 17, fat: 12, carbs: 72 },
      { mealType: 'lunch', name: 'Курка з гречкою та овочами', kcal: 620, protein: 52, fat: 14, carbs: 66 },
      { mealType: 'snack', name: 'Грецький йогурт з ягодами', kcal: 220, protein: 15, fat: 6, carbs: 24 },
      { mealType: 'dinner', name: 'Лосось з овочами та рисом', kcal: 730, protein: 46, fat: 33, carbs: 68 },
    ],
  },
  {
    id: 'mass-day',
    title: 'Набір маси',
    tag: 'Балк',
    kcal: 2850,
    protein: 170,
    fat: 90,
    carbs: 350,
    meals: [
      { mealType: 'breakfast', name: 'Омлет з 3 яєць, хліб, авокадо', kcal: 650, protein: 30, fat: 40, carbs: 35 },
      { mealType: 'lunch', name: 'Яловичина з макаронами', kcal: 850, protein: 55, fat: 25, carbs: 95 },
      { mealType: 'snack', name: 'Протеїновий коктейль з бананом', kcal: 380, protein: 35, fat: 6, carbs: 45 },
      { mealType: 'dinner', name: 'Курка з рисом та олією', kcal: 750, protein: 60, fat: 18, carbs: 85 },
      { mealType: 'snack', name: 'Сир з медом та горіхами', kcal: 220, protein: 12, fat: 8, carbs: 25 },
    ],
  },
  {
    id: 'cut-day',
    title: 'Схуднення',
    tag: 'Дефіцит',
    kcal: 1700,
    protein: 145,
    fat: 50,
    carbs: 160,
    meals: [
      { mealType: 'breakfast', name: 'Сир кисломолочний з яблуком', kcal: 320, protein: 30, fat: 8, carbs: 30 },
      { mealType: 'lunch', name: 'Курка з великим салатом', kcal: 480, protein: 55, fat: 12, carbs: 25 },
      { mealType: 'snack', name: 'Протеїновий батончик', kcal: 210, protein: 20, fat: 7, carbs: 20 },
      { mealType: 'dinner', name: 'Лосось з овочами', kcal: 690, protein: 42, fat: 22, carbs: 85 },
    ],
  },
];
