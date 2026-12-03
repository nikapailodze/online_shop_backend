const { Module } = require('@nestjs/common');
const { ReportsController } = require('./reports.controller');
const { ReportsService } = require('./reports.service');

// Admin reporting built on the Oracle triggers and cursor procedures
class ReportsModule {}

Module({
  controllers: [ReportsController],
  providers: [ReportsService],
})(ReportsModule);

module.exports = { ReportsModule };
