const { BadRequestException, Injectable } = require('@nestjs/common');
const { get, run } = require('../../shared/database');
const data = require('./mealplan.data');
const { computePlan, normalizeInput } = require('./mealplan.compute');

const MAX_ENTRIES_PER_DAY = 80;

function emptyWeek() {
  return Array.from({ length: 7 }, () => []);
}

function cleanWeek(week) {
  if (!Array.isArray(week) || week.length !== 7) return emptyWeek();
  return week.map((entries) =>
    (Array.isArray(entries) ? entries : [])
      .filter((entry) => data.FOOD_BY_ID[entry?.foodId] && data.MEALS.includes(entry?.meal))
      .slice(0, MAX_ENTRIES_PER_DAY)
      .map((entry) => ({
        key: String(entry.key || '').slice(0, 40) || `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        foodId: entry.foodId,
        meal: entry.meal,
      })),
  );
}

function shoppingList(week) {
  const totals = new Map();
  week.flat().forEach((entry) => {
    const food = data.FOOD_BY_ID[entry.foodId];
    totals.set(food.id, (totals.get(food.id) || 0) + food.amount);
  });

  return data.FOOD_GROUPS.map((group) => ({
    group: group.id,
    items: data.FOODS.filter((food) => food.group === group.id && totals.has(food.id)).map((food) => ({
      foodId: food.id,
      amount: totals.get(food.id),
      unit: food.unit,
    })),
  })).filter((section) => section.items.length > 0);
}

function buildResponse(saved) {
  const input = normalizeInput(saved.input);
  const week = cleanWeek(saved.week);
  return {
    input,
    name: String(saved.name || '').slice(0, 60),
    week,
    checked: Array.isArray(saved.checked) ? saved.checked.filter((id) => data.FOOD_BY_ID[id]) : [],
    result: computePlan(input),
    shopping: shoppingList(week),
    updatedAtUtc: saved.updatedAtUtc || null,
  };
}

class MealPlanService {
  getCatalog() {
    return {
      groups: data.FOOD_GROUPS,
      foods: data.FOODS,
      meals: data.MEALS.map((id) => ({ id, name: data.MEAL_NAMES[id], emoji: data.MEAL_EMOJI[id] })),
      ideas: data.MEAL_IDEAS,
      days: data.DAY_NAMES,
    };
  }

  calculate(body) {
    return computePlan(body);
  }

  async getPlan(userId) {
    const row = await get('SELECT "PlanJson", "UpdatedAtUtc" FROM "MealPlans" WHERE "UserId" = ?', [userId]);
    if (!row) return buildResponse({});

    let saved = {};
    try {
      saved = JSON.parse(row.PlanJson || '{}');
    } catch {
      saved = {};
    }
    return buildResponse({ ...saved, updatedAtUtc: row.UpdatedAtUtc });
  }

  async savePlan(userId, body) {
    if (!body || typeof body !== 'object') {
      throw new BadRequestException({ message: 'Plan is missing.' });
    }

    const plan = buildResponse(body);
    const updatedAtUtc = new Date().toISOString();
    const planJson = JSON.stringify({
      input: plan.input,
      name: plan.name,
      week: plan.week,
      checked: plan.checked,
    });

    const existing = await get('SELECT "UserId" FROM "MealPlans" WHERE "UserId" = ?', [userId]);
    if (existing) {
      await run('UPDATE "MealPlans" SET "PlanJson" = ?, "UpdatedAtUtc" = ? WHERE "UserId" = ?', [
        planJson,
        updatedAtUtc,
        userId,
      ]);
    } else {
      await run('INSERT INTO "MealPlans" ("UserId", "PlanJson", "UpdatedAtUtc") VALUES (?, ?, ?)', [
        userId,
        planJson,
        updatedAtUtc,
      ]);
    }

    return { ...plan, updatedAtUtc };
  }

  async deletePlan(userId) {
    await run('DELETE FROM "MealPlans" WHERE "UserId" = ?', [userId]);
    return buildResponse({});
  }
}

Injectable()(MealPlanService);

module.exports = { MealPlanService, shoppingList, cleanWeek };
