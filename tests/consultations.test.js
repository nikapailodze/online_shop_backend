const test = require('node:test');
const assert = require('node:assert/strict');
const { BadRequestException, NotFoundException } = require('@nestjs/common');
const { withMocks } = require('./test-helpers');
const rules = require('../src/modules/consultations/consultations.rules');

const monday = new Date(2026, 0, 5, 11, 30);

const booking = {
  name: 'Mariam',
  surname: 'Beridze',
  email: 'Mariam@Example.com ',
  phoneNumber: '+995 555 12 34 56',
  reason: 'Thyroid check-up',
  date: '2026-01-07',
  time: '10:00',
  topic: 'thyroid',
  visitType: 'video',
};

test('weekdays, Saturdays and Sundays have different hours', () => {
  assert.equal(rules.slotsForDate('2026-01-07').length, 8);
  assert.deepEqual(rules.slotsForDate('2026-01-10'), ['10:00', '11:00', '12:00', '13:00']);
  assert.deepEqual(rules.slotsForDate('2026-01-11'), []);
  assert.deepEqual(rules.slotsForDate('2026-02-30'), []);
});

test('buildDaySlots hides taken and past times', () => {
  const slots = rules.buildDaySlots('2026-01-05', ['14:00'], monday);
  const free = slots.filter((slot) => slot.available).map((slot) => slot.time);
  assert.deepEqual(free, ['12:00', '15:00', '16:00', '17:00']);
});

test('dates outside the booking window are not bookable', () => {
  assert.ok(rules.buildDaySlots('2026-04-01', [], monday).every((slot) => !slot.available));
  assert.ok(rules.buildDaySlots('2026-01-02', [], monday).every((slot) => !slot.available));
});

test('validateBooking cleans input and rejects bad data', () => {
  const data = rules.validateBooking(booking, monday);
  assert.equal(data.email, 'mariam@example.com');
  assert.equal(data.topic, 'thyroid');
  assert.equal(data.visitType, 'video');

  assert.throws(() => rules.validateBooking({ ...booking, time: '13:00' }, monday), BadRequestException);
  assert.throws(() => rules.validateBooking({ ...booking, email: 'nope' }, monday), BadRequestException);
  assert.throws(() => rules.validateBooking({ ...booking, date: '2026-01-05', time: '09:00' }, monday), BadRequestException);
  assert.equal(rules.validateBooking({ ...booking, topic: 'x' }, monday).topic, 'other');
});

function nextWednesday() {
  const now = rules.clinicNow();
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  while (date.getDay() !== 3) date.setDate(date.getDate() + 1);
  return rules.toIsoDate(date);
}

function loadService(db) {
  return withMocks('../src/modules/consultations/consultations.service', {
    '../../shared/database': {
      all: db.all || (async () => []),
      get: db.get || (async () => null),
      run: db.run || (async () => ({ lastID: 7, changes: 1 })),
      transaction: async (callback) => callback(),
    },
  });
}

test('create rejects a slot that is already booked', async () => {
  const scoped = loadService({ get: async () => ({ id: 3 }) });
  try {
    const service = new scoped.loaded.ConsultationsService();
    await assert.rejects(
      service.create(1, { ...booking, date: nextWednesday() }),
      /Someone just booked this time/,
    );
  } finally {
    scoped.restore();
  }
});

test('create stores a pending appointment', async () => {
  const runs = [];
  const scoped = loadService({
    run: async (sql, params) => {
      runs.push(params);
      return { lastID: 12, changes: 1 };
    },
  });
  try {
    const service = new scoped.loaded.ConsultationsService();
    const result = await service.create(4, { ...booking, date: nextWednesday() });
    assert.equal(result.id, 12);
    assert.equal(result.status, 'pending');
    assert.equal(runs[0][0], 4);
    assert.equal(runs[0][11], 'pending');
  } finally {
    scoped.restore();
  }
});

test('cancelMine only cancels the user\'s own active appointments', async () => {
  const appointment = { id: 5, userId: 4, date: nextWednesday(), time: '10:00', status: 'completed' };
  const scoped = loadService({
    get: async (_sql, params) => (params[1] === 4 ? appointment : null),
  });
  try {
    const service = new scoped.loaded.ConsultationsService();
    await assert.rejects(service.cancelMine(9, 5), NotFoundException);
    await assert.rejects(service.cancelMine(4, 5), /can no longer be cancelled/);
  } finally {
    scoped.restore();
  }
});

test('updateStatus rejects unknown statuses', async () => {
  const scoped = loadService({});
  try {
    const service = new scoped.loaded.ConsultationsService();
    await assert.rejects(service.updateStatus(1, { status: 'lost' }), /Unknown status/);
    await assert.rejects(service.updateStatus(1, { status: 'confirmed' }), NotFoundException);
  } finally {
    scoped.restore();
  }
});

test('reopening a cancelled appointment checks the slot is still free', async () => {
  const cancelled = { id: 5, userId: 4, date: '2026-03-04', time: '10:00', status: 'cancelled' };
  const scoped = loadService({
    get: async (sql) => (sql.includes('<>') ? { id: 9 } : cancelled),
  });
  try {
    const service = new scoped.loaded.ConsultationsService();
    await assert.rejects(service.updateStatus(5, { status: 'pending' }), /Another patient/);
  } finally {
    scoped.restore();
  }
});
