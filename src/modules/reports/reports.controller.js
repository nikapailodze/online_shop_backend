/*
 * Reports controller - admin-only endpoints for the "Database Reports" tab.
 *   GET  /api/Reports/admin/summary  -> report data
 *   POST /api/Reports/admin/refresh  -> run cursor procedures, return data
 *   POST /api/Reports/admin/restock  -> run restock procedure { quantity }
 */
const {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  UseGuards,
} = require('@nestjs/common');
const ReflectMetadata = Reflect;
const { ReportsService } = require('./reports.service');
const { AuthGuard } = require('../../shared/auth.guard');
const { AdminGuard } = require('../../shared/admin.guard');

class ReportsController {
  constructor(reportsService) {
    this.reportsService = reportsService;
  }

  async getSummary() {
    return this.reportsService.getSummary();
  }

  async refresh() {
    return this.reportsService.refreshReports();
  }

  async restock(body) {
    return this.reportsService.restockLowStock(body);
  }
}

// Helper: apply a method decorator (this project uses plain JS, no TypeScript)
function decorate(decorator, method) {
  decorator(
    ReportsController.prototype,
    method,
    Object.getOwnPropertyDescriptor(ReportsController.prototype, method),
  );
}

Controller('Reports')(ReportsController);

decorate(Get('admin/summary'), 'getSummary');
decorate(UseGuards(AuthGuard, AdminGuard), 'getSummary');

decorate(Post('admin/refresh'), 'refresh');
decorate(HttpCode(200), 'refresh');
decorate(UseGuards(AuthGuard, AdminGuard), 'refresh');

decorate(Post('admin/restock'), 'restock');
decorate(HttpCode(200), 'restock');
decorate(UseGuards(AuthGuard, AdminGuard), 'restock');
Body()(ReportsController.prototype, 'restock', 0);

ReflectMetadata.defineMetadata(
  'design:paramtypes',
  [ReportsService],
  ReportsController,
);

module.exports = { ReportsController };
