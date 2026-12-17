import { env } from '../config/env.js';

export function isISODate(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s; // rejects 2026-13-45 and 2026-02-31
}

/** 0 = Sunday ... 6 = Saturday, independent of the server time zone. */
export const weekdayOf = (iso) => new Date(`${iso}T00:00:00Z`).getUTCDay();

/** Current date (YYYY-MM-DD) and time (HH:mm) in the workshop's time zone. */
export function nowInTimezone(timeZone = env.timezone) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date()).reduce((acc, p) => ({ ...acc, [p.type]: p.value }), {});
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}