const { PATTERNS, PATTERN_LEVELS } = require('./mealplan.data');

const ACTIVITY_FACTOR = { low: 1.4, moderate: 1.6, high: 1.8 };

// Extra kcal for pregnancy / breastfeeding (IOM DRI 2005)
const STAGE_EXTRA = { none: 0, preg1: 0, preg2: 340, preg3: 452, lact1: 330, lact2: 400 };

const SEXES = ['female', 'male'];
const GOALS = ['maintain', 'healthy'];

function toNumber(value) {
  const parsed = Number(String(value ?? '').replace(',', '.').trim());
  return Number.isFinite(parsed) ? parsed : NaN;
}

function normalizeInput(raw = {}) {
  const sex = SEXES.includes(raw.sex) ? raw.sex : 'female';
  return {
    age: String(raw.age ?? '').slice(0, 6),
    sex,
    weight: String(raw.weight ?? '').slice(0, 6),
    height: String(raw.height ?? '').slice(0, 6),
    activity: ACTIVITY_FACTOR[raw.activity] ? raw.activity : 'low',
    stage: sex === 'female' && raw.stage in STAGE_EXTRA ? raw.stage : 'none',
    goal: GOALS.includes(raw.goal) ? raw.goal : 'maintain',
  };
}

// Mifflin-St Jeor for adults, WHO/Schofield for ages 10-17
function basalMetabolicRate(age, sex, weight, height) {
  if (age < 18) {
    return sex === 'male' ? 17.5 * weight + 651 : 12.2 * weight + 746;
  }
  const base = 10 * weight + 6.25 * height - 5 * age;
  return sex === 'male' ? base + 5 : base - 161;
}

function portionsForLevel(level) {
  const [veg, fruit, grains, protein, dairy, oil] = PATTERNS[level];
  return { veg: veg * 2, fruit: fruit * 2, grains, protein, dairy, fats: Math.round(oil / 5) };
}

function diaryTargets(kcal) {
  return {
    calories: kcal,
    carbs: Math.round((kcal * 0.5) / 4),
    protein: Math.round((kcal * 0.2) / 4),
    fat: Math.round((kcal * 0.3) / 9),
    sugar: Math.round((kcal * 0.1) / 4),
    sodium: 2000,
  };
}

function computePlan(rawInput) {
  const input = normalizeInput(rawInput);
  const age = toNumber(input.age);
  const weight = toNumber(input.weight);
  const height = toNumber(input.height);

  if (![age, weight, height].every((value) => Number.isFinite(value) && value > 0)) {
    return { ok: false, reason: 'incomplete' };
  }
  if (age < 10) return { ok: false, reason: 'tooYoung' };
  if (age > 110 || weight < 25 || weight > 300 || height < 100 || height > 250) {
    return { ok: false, reason: 'outOfRange' };
  }

  const heightM = height / 100;
  const bmi = weight / (heightM * heightM);
  const pregnantOrNursing = input.stage !== 'none';
  const healthyWeight = 24.9 * heightM * heightM;
  const usedHealthyWeight = input.goal === 'healthy' && age >= 18 && !pregnantOrNursing && bmi >= 25;

  const factor = ACTIVITY_FACTOR[input.activity];
  let kcal = basalMetabolicRate(age, input.sex, usedHealthyWeight ? healthyWeight : weight, height) * factor;
  kcal += STAGE_EXTRA[input.stage];

  if (usedHealthyWeight) {
    // lose slowly: at most 600 kcal under current needs
    const maintenance = basalMetabolicRate(age, input.sex, weight, height) * factor;
    kcal = Math.max(kcal, maintenance - 600);
  }
  kcal = Math.max(1200, kcal);

  const rounded = Math.round(kcal / 100) * 100;
  const level = PATTERN_LEVELS.reduce((best, current) =>
    Math.abs(current - kcal) < Math.abs(best - kcal) ? current : best,
  );

  return {
    ok: true,
    bmi: Math.round(bmi * 10) / 10,
    kcal: rounded,
    level,
    usedHealthyWeight,
    healthyWeight: bmi >= 25 && age >= 18 ? Math.round(healthyWeight) : null,
    portions: portionsForLevel(level),
    sugarMaxG: Math.round((rounded * 0.1) / 4),
    waterLiters: input.sex === 'male' ? 2.5 : 2.0,
    diaryTargets: diaryTargets(rounded),
  };
}

module.exports = { computePlan, normalizeInput, basalMetabolicRate };
