const {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} = require('@nestjs/common');
const nodemailer = require('nodemailer');
const { config } = require('../../shared/config');
const { all, get, run, transaction } = require('../../shared/database');
const rules = require('./consultations.rules');

const SELECT_FIELDS = `
  c."Id" AS id,
  c."UserId" AS userId,
  c."Name" AS name,
  c."Surname" AS surname,
  c."Email" AS email,
  c."PhoneNumber" AS phoneNumber,
  c."IdNumber" AS idNumber,
  c."Reason" AS reason,
  c."Date" AS date,
  c."Time" AS time,
  c."Topic" AS topic,
  c."VisitType" AS visitType,
  c."Status" AS status,
  c."CreatedAtUtc" AS createdAtUtc,
  c."UpdatedAtUtc" AS updatedAtUtc
`;

const ACTIVE_FILTER = `COALESCE(c."Status", 'pending') IN ('pending', 'confirmed')`;

function normalize(row) {
  return {
    ...row,
    id: Number(row.id),
    userId: Number(row.userId),
    topic: row.topic || 'other',
    visitType: row.visitType || 'clinic',
    status: row.status || 'pending',
  };
}

class ConsultationsService {
  constructor() {
    this.logger = new Logger('ConsultationsService');
  }

  async takenTimes(date) {
    const rows = await all(
      `SELECT c."Time" AS time FROM "Consultations" c WHERE c."Date" = ? AND ${ACTIVE_FILTER}`,
      [date],
    );
    return rows.map((row) => row.time);
  }

  async getSlots(date) {
    if (!rules.parseIsoDate(date)) {
      throw new BadRequestException({ message: 'Use a date like 2026-01-31.' });
    }
    const slots = rules.buildDaySlots(date, await this.takenTimes(date));
    return { date, closed: slots.length === 0, slots };
  }

  async getCalendar(month) {
    if (!/^\d{4}-\d{2}$/.test(String(month || ''))) {
      throw new BadRequestException({ message: 'Use a month like 2026-01.' });
    }
    const [year, monthIndex] = month.split('-').map(Number);
    const daysInMonth = new Date(year, monthIndex, 0).getDate();

    const rows = await all(
      `SELECT c."Date" AS date, c."Time" AS time FROM "Consultations" c
       WHERE c."Date" >= ? AND c."Date" <= ? AND ${ACTIVE_FILTER}`,
      [`${month}-01`, `${month}-${String(daysInMonth).padStart(2, '0')}`],
    );
    const takenByDate = new Map();
    for (const row of rows) {
      if (!takenByDate.has(row.date)) takenByDate.set(row.date, []);
      takenByDate.get(row.date).push(row.time);
    }

    const days = [];
    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = `${month}-${String(day).padStart(2, '0')}`;
      const slots = rules.buildDaySlots(date, takenByDate.get(date) || []);
      days.push({
        date,
        total: slots.length,
        available: slots.filter((slot) => slot.available).length,
      });
    }
    return { month, days };
  }

  async create(userId, body) {
    const data = rules.validateBooking(body);
    const createdAtUtc = new Date().toISOString();

    const result = await transaction(async () => {
      const clash = await get(
        `SELECT c."Id" AS id FROM "Consultations" c WHERE c."Date" = ? AND c."Time" = ? AND ${ACTIVE_FILTER}`,
        [data.date, data.time],
      );
      if (clash) {
        throw new BadRequestException({
          message: 'Someone just booked this time. Please choose another one.',
        });
      }

      return run(
        `
          INSERT INTO "Consultations"
            ("UserId", "Name", "Surname", "Email", "PhoneNumber", "IdNumber", "Reason", "Date", "Time",
             "Topic", "VisitType", "Status", "CreatedAtUtc", "UpdatedAtUtc")
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
        [
          userId,
          data.name,
          data.surname,
          data.email,
          data.phoneNumber,
          data.idNumber,
          data.reason,
          data.date,
          data.time,
          data.topic,
          data.visitType,
          'pending',
          createdAtUtc,
          createdAtUtc,
        ],
      );
    });

    await this.sendNotification(data);

    return {
      message: 'Consultation scheduled successfully.',
      id: result && result.lastID ? Number(result.lastID) : null,
      date: data.date,
      time: data.time,
      topic: data.topic,
      visitType: data.visitType,
      status: 'pending',
      createdAtUtc,
    };
  }

  async getMine(userId) {
    const rows = await all(
      `SELECT ${SELECT_FIELDS} FROM "Consultations" c WHERE c."UserId" = ? ORDER BY c."Date" DESC, c."Time" DESC`,
      [userId],
    );
    return rows.map(normalize);
  }

  async cancelMine(userId, id) {
    const row = await get(
      `SELECT ${SELECT_FIELDS} FROM "Consultations" c WHERE c."Id" = ? AND c."UserId" = ?`,
      [Number(id), userId],
    );
    if (!row) {
      throw new NotFoundException({ message: 'Appointment not found.' });
    }
    const appointment = normalize(row);
    if (!rules.ACTIVE_STATUSES.includes(appointment.status)) {
      throw new BadRequestException({ message: 'This appointment can no longer be cancelled.' });
    }
    if (rules.isPastSlot(appointment.date, appointment.time)) {
      throw new BadRequestException({ message: 'Past appointments cannot be cancelled.' });
    }
    return this.setStatus(appointment.id, 'cancelled');
  }

  async updateStatus(id, body) {
    const status = String(body?.status || '');
    if (!rules.STATUSES.includes(status)) {
      throw new BadRequestException({ message: 'Unknown status.' });
    }
    const row = await get(`SELECT ${SELECT_FIELDS} FROM "Consultations" c WHERE c."Id" = ?`, [Number(id)]);
    if (!row) {
      throw new NotFoundException({ message: 'Appointment not found.' });
    }
    const current = normalize(row);
    const reopening =
      rules.ACTIVE_STATUSES.includes(status) && !rules.ACTIVE_STATUSES.includes(current.status);
    if (reopening) {
      const clash = await get(
        `SELECT c."Id" AS id FROM "Consultations" c
         WHERE c."Date" = ? AND c."Time" = ? AND c."Id" <> ? AND ${ACTIVE_FILTER}`,
        [current.date, current.time, current.id],
      );
      if (clash) {
        throw new BadRequestException({
          message: 'Another patient has booked this time since it was cancelled.',
        });
      }
    }
    return this.setStatus(current.id, status);
  }

  async setStatus(id, status) {
    const updatedAtUtc = new Date().toISOString();
    await run(
      'UPDATE "Consultations" SET "Status" = ?, "UpdatedAtUtc" = ? WHERE "Id" = ?',
      [status, updatedAtUtc, id],
    );
    const row = await get(`SELECT ${SELECT_FIELDS} FROM "Consultations" c WHERE c."Id" = ?`, [id]);
    return normalize(row);
  }

  async getAll() {
    const rows = await all(
      `SELECT ${SELECT_FIELDS} FROM "Consultations" c ORDER BY c."Date" DESC, c."Time" DESC`,
    );
    return rows.map(normalize);
  }

  async sendNotification(data) {
    const settings = config.emailSettings;
    if (!settings.smtpHost || !settings.notifyEmail) {
      return;
    }

    const transporter = nodemailer.createTransport({
      host: settings.smtpHost,
      port: settings.smtpPort,
      secure: settings.enableSsl,
      auth:
        settings.userName && settings.password
          ? { user: settings.userName, pass: settings.password }
          : undefined,
    });

    try {
      await transporter.sendMail({
        from: settings.fromEmail,
        to: settings.notifyEmail,
        replyTo: data.email,
        subject: `New consultation request: ${data.date} ${data.time}`,
        text: [
          `Name: ${data.name} ${data.surname}`,
          `Email: ${data.email}`,
          `Phone: ${data.phoneNumber}`,
          `ID Number: ${data.idNumber || 'n/a'}`,
          `Date: ${data.date}`,
          `Time: ${data.time}`,
          `Topic: ${data.topic}`,
          `Visit: ${data.visitType === 'video' ? 'Video call' : 'In clinic'}`,
          '',
          data.reason,
        ].join('\n'),
      });
    } catch (error) {
      this.logger.warn(`Failed to send consultation notification: ${String(error)}`);
    }
  }
}

Injectable()(ConsultationsService);

module.exports = { ConsultationsService };
