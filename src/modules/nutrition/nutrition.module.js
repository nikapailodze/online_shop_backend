const { Module } = require('@nestjs/common');
const { NutritionController } = require('./nutrition.controller');
const { NutritionService } = require('./nutrition.service');

// AI-assisted nutrition diary (Oracle triggers, scoring function, cursor report)
class NutritionModule {}

Module({
  controllers: [NutritionController],
  providers: [NutritionService],
})(NutritionModule);

module.exports = { NutritionModule };
