const test = require('node:test');
const assert = require('node:assert/strict');
const { foodScore, mealNutrients } = require('../src/modules/nutrition/nutrition.local');

const lentils = { Calories: 230, CarbsG: 40, ProteinG: 18, FatG: 0.8, FiberG: 15.6, SugarG: 3.6, SodiumMg: 4, GlycemicIndex: 32 };

test('foodScore follows the FN_FOOD_SCORE rules', () => {
  assert.equal(foodScore(lentils, 'General'), 77.38);
  assert.equal(foodScore(lentils, 'Diabetes'), 58.98);
  assert.equal(foodScore(lentils, 'Weight loss'), 72.78);
});

test('mealNutrients multiplies by servings and rounds to one decimal', () => {
  const values = mealNutrients(lentils, 1.5);
  assert.equal(values.Calories, 345);
  assert.equal(values.FiberG, 23.4);
  assert.equal(values.SugarG, 5.4);
});
