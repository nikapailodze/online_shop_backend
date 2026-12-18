// Nutrition diary. On Oracle the triggers, FN_FOOD_SCORE and the weekly
// cursor procedure do the work; on SQLite nutrition.local.js does the same.
const {
  BadRequestException,
  Injectable,
  NotFoundException,
} = require('@nestjs/common');
const database = require('../../shared/database');
const local = require('./nutrition.local');

const { all, get, run, isOracle, transaction } = database;

const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];
const GOALS = ['General', 'Weight loss', 'Diabetes', 'PCOS'];
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// Default daily targets offered for each goal
const GOAL_DEFAULTS = {
  General: { calories: 2200, carbs: 275, protein: 90, fat: 75, sugar: 50, sodium: 2300 },
  'Weight loss': { calories: 1500, carbs: 150, protein: 95, fat: 50, sugar: 35, sodium: 2000 },
  Diabetes: { calories: 1800, carbs: 130, protein: 100, fat: 70, sugar: 25, sodium: 2000 },
  PCOS: { calories: 1600, carbs: 130, protein: 95, fat: 60, sugar: 30, sodium: 2000 },
};

const num = (value) => (value == null ? 0 : Number(value));

function validateDate(value) {
  const date = String(value || '').trim();
  if (!DATE_PATTERN.test(date) || Number.isNaN(Date.parse(date))) {
    throw new BadRequestException({ message: 'Date must be in YYYY-MM-DD format.' });
  }
  return date;
}

function mapFood(row) {
  return {
    id: row.Id,
    name: row.Name,
    category: row.Category,
    servingSize: row.ServingSize,
    calories: num(row.Calories),
    carbs: num(row.CarbsG),
    protein: num(row.ProteinG),
    fat: num(row.FatG),
    fiber: num(row.FiberG),
    sugar: num(row.SugarG),
    sodium: num(row.SodiumMg),
    glycemicIndex: num(row.GlycemicIndex),
  };
}

function mapTarget(row) {
  if (!row) return null;
  return {
    goal: row.Goal,
    calories: num(row.CaloriesTarget),
    carbs: num(row.CarbsTarget),
    protein: num(row.ProteinTarget),
    fat: num(row.FatTarget),
    sugar: num(row.SugarTarget),
    sodium: num(row.SodiumTarget),
  };
}

/** Short reasons explaining why a food was suggested. */
function reasonsFor(food, remaining, goal) {
  const reasons = [];
  if (food.glycemicIndex > 0 && food.glycemicIndex <= 55 && goal !== 'General') {
    reasons.push(`low glycemic index (${food.glycemicIndex})`);
  }
  if (food.glycemicIndex === 0 && food.carbs <= 2) reasons.push('almost no carbs');
  if (food.protein >= 12) reasons.push(`${food.protein} g protein keeps you full`);
  if (food.fiber >= 4) reasons.push(`${food.fiber} g fiber`);
  if (food.sugar <= 3) reasons.push('very little sugar');
  if (remaining) {
    reasons.push(`fits your remaining ${Math.max(0, Math.round(remaining.carbs))} g carbs`);
  }
  return reasons.slice(0, 3);
}

/** One-line daily insight from the totals vs targets (rule-based). */
function buildInsights(totals, target) {
  if (!target) {
    return ['Set your goal and daily targets to get personalised feedback.'];
  }
  if (totals.mealCount === 0) {
    return ['Nothing logged yet today. Start with breakfast.'];
  }

  const insights = [];
  const pct = (value, goal) => Math.round((value / goal) * 100);

  if (totals.carbs > target.carbs) {
    insights.push(`Carbs are at ${pct(totals.carbs, target.carbs)}% of your target - keep the next meal to protein and vegetables.`);
  } else if (totals.carbs > target.carbs * 0.8) {
    insights.push(`Carbs are at ${pct(totals.carbs, target.carbs)}% of your target - choose low-carb options for the rest of the day.`);
  }
  if (totals.sugar > target.sugar) {
    insights.push('Sugar is over your limit today - skip sweet drinks and desserts.');
  }
  if (totals.sodium > target.sodium) {
    insights.push('Sodium is high - avoid salty and processed food for the rest of the day.');
  }
  if (totals.protein < target.protein * 0.5 && totals.mealCount >= 2) {
    insights.push(`Protein is only ${Math.round(totals.protein)} g - add eggs, yogurt, chicken, fish or lentils.`);
  }
  if (totals.calories > target.calories) {
    insights.push('You have passed your calorie target for today.');
  }
  if (insights.length === 0) {
    insights.push('On track - all logged nutrients are within your targets.');
  }
  return insights;
}

class NutritionService {
  async getFoods() {
    const rows = await all('SELECT * FROM "Foods" ORDER BY "Category", "Name"');
    return rows.map(mapFood);
  }

  getGoalDefaults() {
    return GOAL_DEFAULTS;
  }

  /** Everything the Nutrition Diary page shows for one day. */
  async getDay(userId, rawDate) {
    const date = validateDate(rawDate);

    const [targetRow, dayRow, meals, alerts] = await Promise.all([
      get('SELECT * FROM "NutritionTargets" WHERE "UserId" = ?', [userId]),
      get('SELECT * FROM "DailyNutrition" WHERE "UserId" = ? AND "LogDate" = ?', [userId, date]),
      all(
        `
          SELECT m."Id" AS id, m."MealType" AS mealType, m."Servings" AS servings,
                 m."Calories" AS calories, m."CarbsG" AS carbs, m."ProteinG" AS protein,
                 m."FatG" AS fat, m."SugarG" AS sugar, m."SodiumMg" AS sodium,
                 f."Id" AS foodId, f."Name" AS foodName, f."ServingSize" AS servingSize
            FROM "MealLogs" m
            JOIN "Foods" f ON f."Id" = m."FoodId"
           WHERE m."UserId" = ? AND m."LogDate" = ?
           ORDER BY CASE m."MealType" WHEN 'Breakfast' THEN 1 WHEN 'Lunch' THEN 2
                                      WHEN 'Dinner' THEN 3 ELSE 4 END, m."Id"
        `,
        [userId, date],
      ),
      all(
        `
          SELECT "Id" AS id, "Nutrient" AS nutrient, "Amount" AS amount,
                 "Target" AS target, "Message" AS message, "CreatedAt" AS createdAt
            FROM "NutritionAlerts"
           WHERE "UserId" = ? AND "LogDate" = ?
           ORDER BY "Id"
        `,
        [userId, date],
      ),
    ]);

    const target = mapTarget(targetRow);
    const totals = {
      calories: num(dayRow?.Calories),
      carbs: num(dayRow?.CarbsG),
      protein: num(dayRow?.ProteinG),
      fat: num(dayRow?.FatG),
      fiber: num(dayRow?.FiberG),
      sugar: num(dayRow?.SugarG),
      sodium: num(dayRow?.SodiumMg),
      mealCount: num(dayRow?.MealCount),
    };

    return {
      date,
      target,
      totals,
      meals: meals.map((meal) => ({
        id: meal.id,
        mealType: meal.mealType,
        servings: num(meal.servings),
        foodId: meal.foodId,
        foodName: meal.foodName,
        servingSize: meal.servingSize,
        calories: num(meal.calories),
        carbs: num(meal.carbs),
        protein: num(meal.protein),
        fat: num(meal.fat),
        sugar: num(meal.sugar),
        sodium: num(meal.sodium),
      })),
      alerts: alerts.map((alert) => ({
        id: alert.id,
        nutrient: alert.nutrient,
        amount: num(alert.amount),
        target: num(alert.target),
        message: alert.message,
      })),
      insights: buildInsights(totals, target),
      suggestions: await this.getSuggestions(target, totals),
    };
  }

  /**
   * Smart suggestions: foods that still fit today's remaining budget,
   * ranked by FN_FOOD_SCORE for the user's goal.
   */
  async getSuggestions(target, totals) {
    if (!target) return [];

    const remaining = {
      calories: target.calories - totals.calories,
      carbs: target.carbs - totals.carbs,
      sugar: target.sugar - totals.sugar,
    };

    if (!isOracle) {
      const rows = await local.suggestFoods(target.goal, {
        calories: Math.max(remaining.calories, 0),
        carbs: Math.max(remaining.carbs, 0),
        sugar: Math.max(remaining.sugar, 0),
      });
      return rows.map((row) => {
        const food = mapFood(row);
        return { food, score: row.score, reasons: reasonsFor(food, remaining.carbs > 0 ? remaining : null, target.goal) };
      });
    }

    let rows = await all(
      `
        SELECT f.*, fn_food_score(f."Id", ?) AS "score"
          FROM "Foods" f
         WHERE f."Calories" <= ? AND f."CarbsG" <= ? AND f."SugarG" <= ?
         ORDER BY "score" DESC
         FETCH FIRST 3 ROWS ONLY
      `,
      [target.goal, Math.max(remaining.calories, 0), Math.max(remaining.carbs, 0), Math.max(remaining.sugar, 0)],
    );

    // Over budget already: offer the lightest high-scoring foods instead
    if (rows.length === 0) {
      rows = await all(
        `
          SELECT f.*, fn_food_score(f."Id", ?) AS "score"
            FROM "Foods" f
           WHERE f."Calories" <= 170 AND f."SugarG" <= 6
           ORDER BY "score" DESC
           FETCH FIRST 3 ROWS ONLY
        `,
        [target.goal],
      );
    }

    return rows.map((row) => {
      const food = mapFood(row);
      return {
        food,
        score: num(row.score),
        reasons: reasonsFor(food, remaining.carbs > 0 ? remaining : null, target.goal),
      };
    });
  }

  async addMeal(userId, body) {
    const date = validateDate(body?.date);
    const foodId = Number(body?.foodId);
    const servings = Number(body?.servings);
    const mealType = String(body?.mealType || '').trim();

    if (!Number.isInteger(foodId) || foodId <= 0) {
      throw new BadRequestException({ message: 'Choose a food.' });
    }
    if (!Number.isFinite(servings) || servings < 0.25 || servings > 10) {
      throw new BadRequestException({ message: 'Servings must be between 0.25 and 10.' });
    }
    if (!MEAL_TYPES.includes(mealType)) {
      throw new BadRequestException({ message: 'Meal type is invalid.' });
    }

    const food = await get('SELECT * FROM "Foods" WHERE "Id" = ?', [foodId]);
    if (!food) {
      throw new NotFoundException({ message: 'Food not found.' });
    }

    if (!isOracle) {
      const roundedServings = Math.round(servings * 100) / 100;
      await transaction(() => local.addMeal(userId, food, { mealType, servings: roundedServings, date }));
      return this.getDay(userId, date);
    }

    // Nutrients and daily totals are calculated by the triggers
    await run(
      `
        INSERT INTO "MealLogs" ("UserId", "FoodId", "MealType", "Servings", "LogDate", "CreatedAtUtc")
        VALUES (?, ?, ?, ?, ?, ?)
      `,
      [userId, foodId, mealType, Math.round(servings * 100) / 100, date, new Date().toISOString()],
    );

    return this.getDay(userId, date);
  }

  async deleteMeal(userId, mealId) {
    const meal = await get(
      'SELECT * FROM "MealLogs" WHERE "Id" = ? AND "UserId" = ?',
      [mealId, userId],
    );
    if (!meal) {
      throw new NotFoundException({ message: 'Meal not found.' });
    }

    if (!isOracle) {
      await transaction(() => local.deleteMeal(userId, meal));
      return this.getDay(userId, meal.LogDate);
    }

    // TRG_MEALLOGS_DAILY subtracts the meal from the day's totals
    await run('DELETE FROM "MealLogs" WHERE "Id" = ? AND "UserId" = ?', [mealId, userId]);
    return this.getDay(userId, meal.LogDate);
  }

  async saveTarget(userId, body) {
    const goal = String(body?.goal || 'General');
    if (!GOALS.includes(goal)) {
      throw new BadRequestException({ message: 'Goal is invalid.' });
    }

    const fields = ['calories', 'carbs', 'protein', 'fat', 'sugar', 'sodium'];
    const values = {};
    for (const field of fields) {
      const value = Math.round(Number(body?.[field] ?? GOAL_DEFAULTS[goal][field]));
      if (!Number.isFinite(value) || value <= 0 || value > 20000) {
        throw new BadRequestException({ message: `Target for ${field} must be a positive number.` });
      }
      values[field] = value;
    }

    const now = new Date().toISOString();
    const existing = await get('SELECT "UserId" FROM "NutritionTargets" WHERE "UserId" = ?', [userId]);
    const params = [goal, values.calories, values.carbs, values.protein, values.fat,
      values.sugar, values.sodium, now, userId];

    if (existing) {
      await run(
        `
          UPDATE "NutritionTargets"
             SET "Goal" = ?, "CaloriesTarget" = ?, "CarbsTarget" = ?, "ProteinTarget" = ?,
                 "FatTarget" = ?, "SugarTarget" = ?, "SodiumTarget" = ?, "UpdatedAtUtc" = ?
           WHERE "UserId" = ?
        `,
        params,
      );
    } else {
      await run(
        `
          INSERT INTO "NutritionTargets"
            ("Goal", "CaloriesTarget", "CarbsTarget", "ProteinTarget", "FatTarget",
             "SugarTarget", "SodiumTarget", "UpdatedAtUtc", "UserId")
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
        params,
      );
    }

    return mapTarget(await get('SELECT * FROM "NutritionTargets" WHERE "UserId" = ?', [userId]));
  }

  /** Admin: read the last weekly report snapshot. */
  async getWeeklyReport() {
    const rows = await all(`
      SELECT "UserId" AS userId, "CustomerName" AS customerName, "Goal" AS goal,
             "WeekStart" AS weekStart, "WeekEnd" AS weekEnd, "DaysLogged" AS daysLogged,
             "DaysOnTarget" AS daysOnTarget, "AdherencePct" AS adherencePct,
             "AvgCalories" AS avgCalories, "AvgCarbsG" AS avgCarbs, "AvgSugarG" AS avgSugar,
             "AlertCount" AS alertCount, "Recommendation" AS recommendation,
             "GeneratedAt" AS generatedAt
        FROM "WeeklyNutritionReport"
       ORDER BY "AdherencePct" DESC, "CustomerName"
    `);

    return rows.map((row) => ({
      userId: row.userId,
      customerName: row.customerName,
      goal: row.goal,
      weekStart: row.weekStart,
      weekEnd: row.weekEnd,
      daysLogged: num(row.daysLogged),
      daysOnTarget: num(row.daysOnTarget),
      adherencePct: num(row.adherencePct),
      avgCalories: num(row.avgCalories),
      avgCarbs: num(row.avgCarbs),
      avgSugar: num(row.avgSugar),
      alertCount: num(row.alertCount),
      recommendation: row.recommendation,
      generatedAt: row.generatedAt instanceof Date ? row.generatedAt.toISOString() : row.generatedAt,
    }));
  }

  /** Admin: run the cursor procedure for the week ending on endDate. */
  async refreshWeeklyReport(body) {
    const endDate = validateDate(body?.endDate || new Date().toISOString().slice(0, 10));

    if (!isOracle) {
      const output = await local.buildWeeklyReport(endDate);
      return { output, report: await this.getWeeklyReport() };
    }
    const result = await database.callProcedure(
      'BEGIN sp_weekly_nutrition_report(:endDate); END;',
      { endDate },
    );

    return {
      output: [`> EXEC sp_weekly_nutrition_report('${endDate}');`, ...result.output],
      report: await this.getWeeklyReport(),
    };
  }
}

Injectable()(NutritionService);

module.exports = { NutritionService };
