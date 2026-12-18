const test = require('node:test');
const assert = require('node:assert/strict');
const { withMocks } = require('./test-helpers');
const { computePlan } = require('../src/modules/mealplan/mealplan.compute');

test('computePlan returns calories and portions for an adult', () => {
  const plan = computePlan({ age: '34', sex: 'female', weight: '62', height: '168', activity: 'moderate' });

  assert.equal(plan.ok, true);
  assert.equal(plan.kcal, 2100);
  assert.equal(plan.level, 2200);
  assert.deepEqual(plan.portions, { veg: 6, fruit: 4, grains: 7, protein: 6, dairy: 3, fats: 6 });
  assert.equal(plan.diaryTargets.calories, 2100);
});

test('computePlan lowers calories slowly for the healthy-weight goal', () => {
  const keep = computePlan({ age: '34', sex: 'female', weight: '82', height: '168', goal: 'maintain' });
  const lose = computePlan({ age: '34', sex: 'female', weight: '82', height: '168', goal: 'healthy' });

  assert.equal(lose.usedHealthyWeight, true);
  assert.ok(lose.kcal < keep.kcal);
  assert.ok(keep.kcal - lose.kcal <= 600);
});

test('computePlan refuses children under 10 and incomplete input', () => {
  assert.deepEqual(computePlan({ age: '8', weight: '25', height: '125' }), { ok: false, reason: 'tooYoung' });
  assert.deepEqual(computePlan({ age: '30' }), { ok: false, reason: 'incomplete' });
});

test('savePlan drops unknown foods and builds the shopping list', async () => {
  const writes = [];
  const scoped = withMocks('../src/modules/mealplan/mealplan.service', {
    '../../shared/database': {
      get: async () => null,
      run: async (...args) => {
        writes.push(args);
        return { lastID: null, changes: 1 };
      },
    },
  });

  try {
    const { MealPlanService } = scoped.loaded;
    const service = new MealPlanService();
    const week = Array.from({ length: 7 }, () => []);
    week[0] = [
      { key: 'a', foodId: 'tomato', meal: 'breakfast' },
      { key: 'b', foodId: 'tomato', meal: 'lunch' },
      { key: 'c', foodId: 'not-a-food', meal: 'lunch' },
      { key: 'd', foodId: 'egg', meal: 'party' },
    ];

    const saved = await service.savePlan(7, { input: { age: '30', weight: '70', height: '175', sex: 'male' }, week });

    assert.equal(saved.week[0].length, 2);
    assert.deepEqual(saved.shopping, [{ group: 'veg', items: [{ foodId: 'tomato', amount: 160, unit: 'g' }] }]);
    assert.equal(saved.result.ok, true);
    assert.match(writes[0][0], /INSERT INTO "MealPlans"/);
    assert.equal(writes[0][1][0], 7);
  } finally {
    scoped.restore();
  }
});

test('catalog meal ideas only use foods that exist', () => {
  const { MealPlanService } = require('../src/modules/mealplan/mealplan.service');
  const catalog = new MealPlanService().getCatalog();
  const ids = new Set(catalog.foods.map((food) => food.id));

  assert.ok(catalog.foods.length >= 90);
  for (const idea of catalog.ideas) {
    for (const foodId of idea.foods) assert.ok(ids.has(foodId), `${idea.id} uses unknown food ${foodId}`);
  }
});
