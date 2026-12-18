/*
 *   GET    /api/MealPlan/catalog     foods, food groups, meals, meal ideas
 *   POST   /api/MealPlan/calculate   daily calories and portions for { age, sex, weight, ... }
 *   GET    /api/MealPlan             the signed-in user's saved plan
 *   PUT    /api/MealPlan             save the plan { input, name, week, checked }
 *   DELETE /api/MealPlan             start over
 */
const { Body, Controller, Delete, Get, HttpCode, Post, Put, UseGuards } = require('@nestjs/common');
const ReflectMetadata = Reflect;
const { MealPlanService } = require('./mealplan.service');
const { AuthGuard } = require('../../shared/auth.guard');
const { CurrentUser } = require('../../shared/current-user.decorator');

class MealPlanController {
  constructor(mealPlanService) {
    this.mealPlanService = mealPlanService;
  }

  getCatalog() {
    return this.mealPlanService.getCatalog();
  }

  calculate(body) {
    return this.mealPlanService.calculate(body);
  }

  async getPlan(user) {
    return this.mealPlanService.getPlan(user.Id);
  }

  async savePlan(user, body) {
    return this.mealPlanService.savePlan(user.Id, body);
  }

  async deletePlan(user) {
    return this.mealPlanService.deletePlan(user.Id);
  }
}

function decorate(decorator, method) {
  decorator(
    MealPlanController.prototype,
    method,
    Object.getOwnPropertyDescriptor(MealPlanController.prototype, method),
  );
}

Controller('MealPlan')(MealPlanController);

decorate(Get('catalog'), 'getCatalog');

decorate(Post('calculate'), 'calculate');
decorate(HttpCode(200), 'calculate');
Body()(MealPlanController.prototype, 'calculate', 0);

decorate(Get(), 'getPlan');
decorate(UseGuards(AuthGuard), 'getPlan');
CurrentUser()(MealPlanController.prototype, 'getPlan', 0);

decorate(Put(), 'savePlan');
decorate(UseGuards(AuthGuard), 'savePlan');
CurrentUser()(MealPlanController.prototype, 'savePlan', 0);
Body()(MealPlanController.prototype, 'savePlan', 1);

decorate(Delete(), 'deletePlan');
decorate(UseGuards(AuthGuard), 'deletePlan');
CurrentUser()(MealPlanController.prototype, 'deletePlan', 0);

ReflectMetadata.defineMetadata('design:paramtypes', [MealPlanService], MealPlanController);

module.exports = { MealPlanController };
