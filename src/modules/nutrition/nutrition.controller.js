/*
 * Nutrition controller
 *   GET    /api/Nutrition/foods                 food catalogue
 *   GET    /api/Nutrition/goals                 default targets per goal
 *   GET    /api/Nutrition/day?date=YYYY-MM-DD   diary, totals, alerts, suggestions
 *   POST   /api/Nutrition/meals                 log a meal { foodId, servings, mealType, date }
 *   DELETE /api/Nutrition/meals/:id             remove a meal
 *   PUT    /api/Nutrition/target                save goal and daily targets
 *   GET    /api/Nutrition/admin/weekly          weekly report (admin)
 *   POST   /api/Nutrition/admin/weekly/refresh  run the cursor procedure (admin)
 */
const {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UseGuards,
} = require('@nestjs/common');
const ReflectMetadata = Reflect;
const { NutritionService } = require('./nutrition.service');
const { AuthGuard } = require('../../shared/auth.guard');
const { AdminGuard } = require('../../shared/admin.guard');
const { CurrentUser } = require('../../shared/current-user.decorator');

class NutritionController {
  constructor(nutritionService) {
    this.nutritionService = nutritionService;
  }

  async getFoods() {
    return this.nutritionService.getFoods();
  }

  getGoals() {
    return this.nutritionService.getGoalDefaults();
  }

  async getDay(user, date) {
    return this.nutritionService.getDay(user.Id, date);
  }

  async addMeal(user, body) {
    return this.nutritionService.addMeal(user.Id, body);
  }

  async deleteMeal(user, id) {
    return this.nutritionService.deleteMeal(user.Id, id);
  }

  async saveTarget(user, body) {
    return this.nutritionService.saveTarget(user.Id, body);
  }

  async getWeekly() {
    return this.nutritionService.getWeeklyReport();
  }

  async refreshWeekly(body) {
    return this.nutritionService.refreshWeeklyReport(body);
  }
}

// Helper: apply a method decorator (plain JS, no TypeScript decorators)
function decorate(decorator, method) {
  decorator(
    NutritionController.prototype,
    method,
    Object.getOwnPropertyDescriptor(NutritionController.prototype, method),
  );
}

Controller('Nutrition')(NutritionController);

decorate(Get('foods'), 'getFoods');
decorate(Get('goals'), 'getGoals');

decorate(Get('day'), 'getDay');
decorate(UseGuards(AuthGuard), 'getDay');
CurrentUser()(NutritionController.prototype, 'getDay', 0);
Query('date')(NutritionController.prototype, 'getDay', 1);

decorate(Post('meals'), 'addMeal');
decorate(UseGuards(AuthGuard), 'addMeal');
CurrentUser()(NutritionController.prototype, 'addMeal', 0);
Body()(NutritionController.prototype, 'addMeal', 1);

decorate(Delete('meals/:id'), 'deleteMeal');
decorate(UseGuards(AuthGuard), 'deleteMeal');
CurrentUser()(NutritionController.prototype, 'deleteMeal', 0);
Param('id', ParseIntPipe)(NutritionController.prototype, 'deleteMeal', 1);

decorate(Put('target'), 'saveTarget');
decorate(UseGuards(AuthGuard), 'saveTarget');
CurrentUser()(NutritionController.prototype, 'saveTarget', 0);
Body()(NutritionController.prototype, 'saveTarget', 1);

decorate(Get('admin/weekly'), 'getWeekly');
decorate(UseGuards(AuthGuard, AdminGuard), 'getWeekly');

decorate(Post('admin/weekly/refresh'), 'refreshWeekly');
decorate(HttpCode(200), 'refreshWeekly');
decorate(UseGuards(AuthGuard, AdminGuard), 'refreshWeekly');
Body()(NutritionController.prototype, 'refreshWeekly', 0);

ReflectMetadata.defineMetadata(
  'design:paramtypes',
  [NutritionService],
  NutritionController,
);

module.exports = { NutritionController };
