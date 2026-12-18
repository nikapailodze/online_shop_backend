const {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} = require('@nestjs/common');
const ReflectMetadata = Reflect;
const { ConsultationsService } = require('./consultations.service');
const { AuthGuard } = require('../../shared/auth.guard');
const { AdminGuard } = require('../../shared/admin.guard');
const { CurrentUser } = require('../../shared/current-user.decorator');

class ConsultationsController {
  constructor(consultationsService) {
    this.consultationsService = consultationsService;
  }

  async slots(date) {
    return this.consultationsService.getSlots(date);
  }

  async calendar(month) {
    return this.consultationsService.getCalendar(month);
  }

  async create(user, body) {
    return this.consultationsService.create(user.Id, body);
  }

  async mine(user) {
    return this.consultationsService.getMine(user.Id);
  }

  async cancelMine(user, id) {
    return this.consultationsService.cancelMine(user.Id, id);
  }

  async getAll() {
    return this.consultationsService.getAll();
  }

  async updateStatus(id, body) {
    return this.consultationsService.updateStatus(id, body);
  }
}

const proto = ConsultationsController.prototype;

function route(decorator, method, guards) {
  const descriptor = Object.getOwnPropertyDescriptor(proto, method);
  decorator(proto, method, descriptor);
  if (guards) {
    UseGuards(...guards)(proto, method, Object.getOwnPropertyDescriptor(proto, method));
  }
}

Controller('Consultations')(ConsultationsController);

route(Get('slots'), 'slots');
Query('date')(proto, 'slots', 0);

route(Get('calendar'), 'calendar');
Query('month')(proto, 'calendar', 0);

route(Post(), 'create', [AuthGuard]);
CurrentUser()(proto, 'create', 0);
Body()(proto, 'create', 1);

route(Get('mine'), 'mine', [AuthGuard]);
CurrentUser()(proto, 'mine', 0);

route(Patch('mine/:id/cancel'), 'cancelMine', [AuthGuard]);
CurrentUser()(proto, 'cancelMine', 0);
Param('id')(proto, 'cancelMine', 1);

route(Get('admin/all'), 'getAll', [AuthGuard, AdminGuard]);

route(Patch('admin/:id'), 'updateStatus', [AuthGuard, AdminGuard]);
Param('id')(proto, 'updateStatus', 0);
Body()(proto, 'updateStatus', 1);

ReflectMetadata.defineMetadata(
  'design:paramtypes',
  [ConsultationsService],
  ConsultationsController,
);

module.exports = { ConsultationsController };
