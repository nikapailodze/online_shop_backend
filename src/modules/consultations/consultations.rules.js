const { BadRequestException } = require('@nestjs/common');

const WEEKDAY_SLOTS = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'];
const SATURDAY_SLOTS = ['10:00', '11:00', '12:00', '13:00'];
const BOOKING_WINDOW_DAYS = 60;

const TOPICS = ['diabetes', 'thyroid', 'weight', 'pcos', 'bone', 'other'];
const VISIT_TYPES = ['clinic', 'video'];
const STATUSES = ['pending', 'confirmed', 'completed', 'cancelled'];
const ACTIVE_STATUSES = ['pending', 'confirmed'];

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clinicNow() {
  const zone = process.env.CLINIC_TIMEZONE || 'Asia/Tbilisi';
  try {
    return new Date(new Date().toLocaleString('en-US', { timeZone: zone }));
  } catch {
    return new Date();
  }
}

function pad(value) {
  return String(value).padStart(2, '0');
}

function toIsoDate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function parseIsoDate(value) {
  if (!DATE_RE.test(String(value || ''))) return null;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) {
    return null;
  }
  return date;
}

function slotsForDate(value) {
  const date = parseIsoDate(value);
  if (!date) return [];
  const day = date.getDay();
  if (day === 0) return [];
  return day === 6 ? SATURDAY_SLOTS : WEEKDAY_SLOTS;
}

function isPastSlot(dateValue, time, now = clinicNow()) {
  const today = toIsoDate(now);
  if (dateValue < today) return true;
  if (dateValue > today) return false;
  const current = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  return time <= current;
}

function isWithinWindow(dateValue, now = clinicNow()) {
  const last = new Date(now.getFullYear(), now.getMonth(), now.getDate() + BOOKING_WINDOW_DAYS);
  return dateValue >= toIsoDate(now) && dateValue <= toIsoDate(last);
}

function buildDaySlots(dateValue, takenTimes, now = clinicNow()) {
  const taken = new Set(takenTimes);
  const open = isWithinWindow(dateValue, now);
  return slotsForDate(dateValue).map((time) => ({
    time,
    available: open && !taken.has(time) && !isPastSlot(dateValue, time, now),
  }));
}

function clean(value, max) {
  return String(value ?? '').trim().slice(0, max);
}

function validateBooking(body, now = clinicNow()) {
  const data = {
    name: clean(body.name, 100),
    surname: clean(body.surname, 100),
    email: clean(body.email, 255).toLowerCase(),
    phoneNumber: clean(body.phoneNumber, 40),
    idNumber: clean(body.idNumber, 40) || null,
    reason: clean(body.reason, 2000),
    date: clean(body.date, 10),
    time: clean(body.time, 5),
    topic: TOPICS.includes(body.topic) ? body.topic : 'other',
    visitType: VISIT_TYPES.includes(body.visitType) ? body.visitType : 'clinic',
  };

  const errors = [];
  if (!data.name) errors.push('Name is required.');
  if (!data.surname) errors.push('Surname is required.');
  if (!EMAIL_RE.test(data.email)) errors.push('A valid email is required.');
  if (data.phoneNumber.replace(/\D/g, '').length < 6) errors.push('A valid phone number is required.');
  if (data.reason.length < 5) errors.push('Please describe the reason for your visit.');

  if (!slotsForDate(data.date).includes(data.time)) {
    errors.push('Please choose one of the available times.');
  } else if (!isWithinWindow(data.date, now) || isPastSlot(data.date, data.time, now)) {
    errors.push('This time is no longer available.');
  }

  if (errors.length) {
    throw new BadRequestException({ message: errors[0], errors });
  }

  return data;
}

module.exports = {
  clinicNow,
  WEEKDAY_SLOTS,
  SATURDAY_SLOTS,
  BOOKING_WINDOW_DAYS,
  TOPICS,
  VISIT_TYPES,
  STATUSES,
  ACTIVE_STATUSES,
  toIsoDate,
  parseIsoDate,
  slotsForDate,
  isPastSlot,
  isWithinWindow,
  buildDaySlots,
  validateBooking,
};
