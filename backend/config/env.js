import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const num = (value, fallback) => {
  if (value === undefined || value === '') return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};
const list = (value, fallback) => (value ? value.split(',').map((s) => s.trim()).filter(Boolean) : fallback);

const nodeEnv = process.env.NODE_ENV || 'development';
const isProd = nodeEnv === 'production';

const missing = ['MONGO_URI', 'JWT_SECRET'].filter((k) => !process.env[k]);
if (missing.length) {
  throw new Error(`Missing required environment variable(s): ${missing.join(', ')}. Copy .env.example to .env and fill them in.`);
}
if (isProd && process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters in production.');
}

const timeSlots = list(process.env.TIME_SLOTS, ['08:30', '09:30', '10:30', '11:30', '13:00', '14:00', '15:00', '16:00']);
if (!timeSlots.every((t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t))) {
  throw new Error('TIME_SLOTS must be a comma separated list of HH:mm values, e.g. 08:30,09:30');
}

export const env = Object.freeze({
  nodeEnv,
  isProd,
  port: num(process.env.PORT, 5000),
  mongoUri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  bcryptRounds: num(process.env.BCRYPT_ROUNDS, 12),
  clientUrls: list(process.env.CLIENT_URL, ['http://localhost:5173']),
  timezone: process.env.TIMEZONE || 'UTC',
  bays: Math.max(1, Math.floor(num(process.env.BAYS_PER_SLOT, 2))),
  closedWeekdays: list(process.env.CLOSED_WEEKDAYS, ['0']).map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n <= 6),
  timeSlots,
});