import { addDaysISO, formatDate, formatTime12, shortRef, todayISO, weekdayOf } from './format.js';

describe('format helpers', () => {
  it('formats 24h times as 12h', () => {
    expect(formatTime12('08:30')).toBe('8:30 AM');
    expect(formatTime12('13:00')).toBe('1:00 PM');
    expect(formatTime12('00:15')).toBe('12:15 AM');
  });
  it('keeps BK- references and shortens Mongo ids', () => {
    expect(shortRef('BK-4821')).toBe('BK-4821');
    expect(shortRef('64f1a2b3c4d5e6f7a8b9c0d1')).toBe('BK-B9C0D1');
  });
  it('adds days using local dates', () => {
    expect(addDaysISO(0)).toBe(todayISO());
    expect(addDaysISO(1, new Date(2026, 11, 31))).toBe('2027-01-01');
  });
  it('formats a date and finds the weekday', () => {
    expect(formatDate('2026-12-25')).toContain('2026');
    expect(weekdayOf('2026-12-06')).toBe(0); // Sunday
  });
});
