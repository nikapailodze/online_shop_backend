const { Module } = require('@nestjs/common');
const { MealPlanController } = require('./mealplan.controller');
const { MealPlanService } = require('./mealplan.service');

class MealPlanModule {}

Module({
  controllers: [MealPlanController],
  providers: [MealPlanService],
})(MealPlanModule);

module.exports = { MealPlanModule };
