const { Module } = require('@nestjs/common');
const { AuthModule } = require('./auth/auth.module');
const { ProductsModule } = require('./products/products.module');
const { CartModule } = require('./cart/cart.module');
const { OrdersModule } = require('./orders/orders.module');
const { ConsultationsModule } = require('./consultations/consultations.module');
const { BlogsModule } = require('./blogs/blogs.module');
const { CalculatorsModule } = require('./calculators/calculators.module');
const { ReportsModule } = require('./reports/reports.module');
const { NutritionModule } = require('./nutrition/nutrition.module');
const { MealPlanModule } = require('./mealplan/mealplan.module');

class AppModule {}

Module({
  imports: [
    AuthModule,
    ProductsModule,
    CartModule,
    OrdersModule,
    ConsultationsModule,
    BlogsModule,
    CalculatorsModule,
    ReportsModule,
    NutritionModule,
    MealPlanModule,
  ],
})(AppModule);

module.exports = { AppModule };
