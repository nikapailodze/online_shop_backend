// SQLite version of the diary logic that Oracle does with
// TRG_MEALLOGS_NUTRIENTS, TRG_MEALLOGS_DAILY, FN_FOOD_SCORE and
// SP_WEEKLY_NUTRITION_REPORT. Used when DB_CLIENT is not "oracle".
const { all, get, run } = require('../../shared/database');

const round1 = (value) => Math.round(Number(value || 0) * 10) / 10;

const NUTRIENTS = ['Calories', 'CarbsG', 'ProteinG', 'FatG', 'FiberG', 'SugarG', 'SodiumMg'];

function mealNutrients(food, servings) {
  const values = {};
  for (const key of NUTRIENTS) values[key] = round1(Number(food[key]) * servings);
  return values;
}

async function applyMealToDay(userId, date, meal, sign) {
  const day = await get('SELECT * FROM "DailyNutrition" WHERE "UserId" = ? AND "LogDate" = ?', [userId, date]);
  const next = {};
  for (const key of NUTRIENTS) {
    next[key] = round1(Math.max(Number(day?.[key] || 0) + sign * Number(meal[key] || 0), 0));
  }
  next.MealCount = Math.max(Number(day?.MealCount || 0) + sign, 0);

  if (day) {
    await run(
      `UPDATE "DailyNutrition"
          SET "Calories" = ?, "CarbsG" = ?, "ProteinG" = ?, "FatG" = ?, "FiberG" = ?,
              "SugarG" = ?, "SodiumMg" = ?, "MealCount" = ?
        WHERE "UserId" = ? AND "LogDate" = ?`,
      [...NUTRIENTS.map((key) => next[key]), next.MealCount, userId, date],
    );
  } else {
    await run(
      `INSERT INTO "DailyNutrition"
         ("UserId", "LogDate", "Calories", "CarbsG", "ProteinG", "FatG", "FiberG", "SugarG", "SodiumMg", "MealCount")
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, date, ...NUTRIENTS.map((key) => next[key]), next.MealCount],
    );
  }
  return next;
}

async function raiseAlert(userId, date, nutrient, amount, target, unit) {
  const message = `${nutrient} reached ${amount} ${unit} - over your daily target of ${target} ${unit}.`;
  const existing = await get(
    'SELECT "Id" FROM "NutritionAlerts" WHERE "UserId" = ? AND "LogDate" = ? AND "Nutrient" = ?',
    [userId, date, nutrient],
  );
  if (existing) {
    await run('UPDATE "NutritionAlerts" SET "Amount" = ?, "Message" = ? WHERE "Id" = ?', [amount, message, existing.Id]);
  } else {
    await run(
      `INSERT INTO "NutritionAlerts" ("UserId", "LogDate", "Nutrient", "Amount", "Target", "Message", "CreatedAt")
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, date, nutrient, amount, target, message, new Date().toISOString()],
    );
  }
}

async function checkTargets(userId, date, day) {
  const target = await get('SELECT * FROM "NutritionTargets" WHERE "UserId" = ?', [userId]);
  if (!target) return;

  const checks = [
    ['Calories', day.Calories, target.CaloriesTarget, 'kcal'],
    ['Carbs', day.CarbsG, target.CarbsTarget, 'g'],
    ['Sugar', day.SugarG, target.SugarTarget, 'g'],
    ['Sodium', day.SodiumMg, target.SodiumTarget, 'mg'],
  ];
  for (const [nutrient, amount, limit, unit] of checks) {
    if (Number(amount) > Number(limit)) {
      await raiseAlert(userId, date, nutrient, round1(amount), Number(limit), unit);
    }
  }
}

async function addMeal(userId, food, { mealType, servings, date }) {
  const values = mealNutrients(food, servings);
  await run(
    `INSERT INTO "MealLogs"
       ("UserId", "FoodId", "MealType", "Servings", "LogDate", "Calories", "CarbsG", "ProteinG",
        "FatG", "FiberG", "SugarG", "SodiumMg", "CreatedAtUtc")
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [userId, food.Id, mealType, servings, date, ...NUTRIENTS.map((key) => values[key]), new Date().toISOString()],
  );
  const day = await applyMealToDay(userId, date, values, 1);
  await checkTargets(userId, date, day);
}

async function deleteMeal(userId, meal) {
  await run('DELETE FROM "MealLogs" WHERE "Id" = ? AND "UserId" = ?', [meal.Id, userId]);
  await applyMealToDay(userId, meal.LogDate, meal, -1);
}

// same rule as FN_FOOD_SCORE
function foodScore(food, goal) {
  let score =
    Number(food.ProteinG) * 2 + Number(food.FiberG) * 3 - Number(food.SugarG) * 1.5 - Number(food.SodiumMg) / 200;
  if (goal === 'Diabetes' || goal === 'PCOS') {
    score -= Number(food.GlycemicIndex) / 5 + Number(food.CarbsG) * 0.3;
  } else if (goal === 'Weight loss') {
    score -= Number(food.Calories) / 50;
  }
  return Math.round(score * 100) / 100;
}

async function suggestFoods(goal, limits) {
  const foods = await all('SELECT * FROM "Foods"');
  const ranked = (rows) =>
    rows
      .map((food) => ({ ...food, score: foodScore(food, goal) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

  const fitting = foods.filter(
    (food) =>
      Number(food.Calories) <= limits.calories && Number(food.CarbsG) <= limits.carbs && Number(food.SugarG) <= limits.sugar,
  );
  if (fitting.length > 0) return ranked(fitting);
  return ranked(foods.filter((food) => Number(food.Calories) <= 170 && Number(food.SugarG) <= 6));
}

function shiftDate(date, days) {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

// same rules as SP_WEEKLY_NUTRITION_REPORT
async function buildWeeklyReport(endDate) {
  const start = shiftDate(endDate, -6);
  const output = [`Weekly nutrition report ${start} to ${endDate}`];
  const users = await all(
    `SELECT t."UserId", u."Name", u."Surname", t."Goal", t."CaloriesTarget", t."CarbsTarget", t."SugarTarget"
       FROM "NutritionTargets" t
       JOIN "Users" u ON u."Id" = t."UserId"
      ORDER BY u."Name"`,
  );

  await run('DELETE FROM "WeeklyNutritionReport"');

  for (const user of users) {
    const days = await all(
      `SELECT "LogDate", "Calories", "CarbsG", "SugarG" FROM "DailyNutrition"
        WHERE "UserId" = ? AND "LogDate" BETWEEN ? AND ? AND "MealCount" > 0
        ORDER BY "LogDate"`,
      [user.UserId, start, endDate],
    );
    const alertRow = await get(
      'SELECT COUNT(*) AS total FROM "NutritionAlerts" WHERE "UserId" = ? AND "LogDate" BETWEEN ? AND ?',
      [user.UserId, start, endDate],
    );

    const calTarget = Number(user.CaloriesTarget);
    const carbTarget = Number(user.CarbsTarget);
    const sugarTarget = Number(user.SugarTarget);
    const onTarget = days.filter((d) => Number(d.Calories) <= calTarget * 1.05 && Number(d.CarbsG) <= carbTarget).length;

    let avgCal = 0;
    let avgCarb = 0;
    let avgSugar = 0;
    let pct = 0;
    let advice;

    if (days.length === 0) {
      advice = 'No meals logged this week. Log your meals daily to receive feedback.';
    } else {
      const sum = (key) => days.reduce((total, d) => total + Number(d[key]), 0);
      avgCal = round1(sum('Calories') / days.length);
      avgCarb = round1(sum('CarbsG') / days.length);
      avgSugar = round1(sum('SugarG') / days.length);
      pct = round1((onTarget / days.length) * 100);

      const parts = [];
      if (avgCarb > carbTarget) {
        parts.push(
          `Average carbs ${avgCarb} g/day are above your ${carbTarget} g target: swap white bread, white rice and juice for lentils, vegetables or whole grains.`,
        );
      }
      if (avgSugar > sugarTarget) {
        parts.push(`Sugar averages ${avgSugar} g/day: cut sweet drinks and sweets first.`);
      }
      if (avgCal > calTarget * 1.05) {
        parts.push(`Calories average ${avgCal} kcal/day, above your ${calTarget} kcal goal: reduce portion sizes at dinner.`);
      }
      if (user.Goal === 'Diabetes' || user.Goal === 'PCOS') {
        parts.push('Choose low glycemic index foods and pair carbs with protein.');
      }
      advice = parts.join(' ');
      if (pct >= 80) advice = `Excellent week - on target ${onTarget} of ${days.length} days. ${advice}`;
      else if (!advice) advice = 'Good balance overall - keep logging every meal.';
      advice = advice.trim().slice(0, 1000);
    }

    const fullName = `${user.Name} ${user.Surname || ''}`.trim();
    await run(
      `INSERT INTO "WeeklyNutritionReport"
         ("UserId", "CustomerName", "Goal", "WeekStart", "WeekEnd", "DaysLogged", "DaysOnTarget",
          "AdherencePct", "AvgCalories", "AvgCarbsG", "AvgSugarG", "AlertCount", "Recommendation", "GeneratedAt")
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user.UserId, fullName, user.Goal, start, endDate, days.length, onTarget, pct,
        avgCal, avgCarb, avgSugar, Number(alertRow?.total || 0), advice, new Date().toISOString(),
      ],
    );
    output.push(`${fullName}: ${onTarget}/${days.length} days on target (${pct}%)`);
  }

  return output;
}

module.exports = { addMeal, deleteMeal, foodScore, suggestFoods, buildWeeklyReport, mealNutrients };
