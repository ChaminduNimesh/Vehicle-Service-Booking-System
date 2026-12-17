import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

const make = (windowMs, limit, message, extra = {}) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { message },
    skip: () => env.nodeEnv === 'test',
    ...extra,
  });

const MIN = 60 * 1000;
export const apiLimiter = make(15 * MIN, 600, 'Too many requests. Please slow down and try again shortly.');
export const loginLimiter = make(15 * MIN, 10, 'Too many sign-in attempts. Please try again in 15 minutes.', { skipSuccessfulRequests: true });
export const createBookingLimiter = make(60 * MIN, 20, 'Too many bookings from this connection. Please try again later.');
export const lookupLimiter = make(MIN, 60, 'Too many lookups. Please wait a minute and try again.');