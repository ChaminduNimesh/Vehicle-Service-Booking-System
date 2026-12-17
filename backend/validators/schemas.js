import { z } from 'zod';
import { STATUSES } from '../models/Booking.js';
import { isISODate } from '../utils/dates.js';

const text = (label, min, max) =>
  z.string({ required_error: `${label} is required`, invalid_type_error: `${label} must be text` })
    .trim()
    .min(min, min === 1 ? `${label} is required` : `${label} must be at least ${min} characters`)
    .max(max, `${label} must be at most ${max} characters`);

const isoDate = z.string({ required_error: 'Date is required', invalid_type_error: 'Date must be text' })
  .refine(isISODate, 'Date must look like YYYY-MM-DD');

// Only plain strings/numbers are accepted, so objects such as {"$ne": null} can never reach a database query.
export const loginBody = z.object({
  username: text('Username', 1, 60),
  password: z.string({ required_error: 'Password is required', invalid_type_error: 'Password must be text' }).min(1, 'Password is required').max(128),
});

export const createBookingBody = z.object({
  customerName: text('Name', 2, 80),
  phone: text('Phone number', 1, 20).regex(/^[0-9 +()-]{9,16}$/, 'Enter a valid phone number'),
  vehicleNumber: text('Vehicle number', 1, 20).regex(/^[A-Za-z0-9 -]{3,12}$/, 'Enter a valid vehicle number, e.g. CAB-1234').transform((v) => v.toUpperCase()),
  serviceType: text('Service type', 2, 60),
  date: isoDate,
  time: z.string({ required_error: 'Time is required' }).regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Time must look like HH:mm'),
  notes: z.string().trim().max(300, 'Notes must be at most 300 characters').optional().default(''),
});

export const statusBody = z.object({
  status: z.enum(STATUSES, { errorMap: () => ({ message: `Status must be one of: ${STATUSES.join(', ')}` }) }),
});

export const listQuery = z.object({
  status: z.enum(STATUSES).optional(),
  date: isoDate.optional(),
  q: z.string().trim().max(80).optional(),
  limit: z.coerce.number().int().min(1).max(2000).default(1000),
});

export const availabilityQuery = z.object({ date: isoDate });

export const idParams = z.object({ id: z.string().trim().min(3).max(40) });

export const serviceBody = z.object({
  name: text('Service name', 3, 60),
  description: text('Description', 8, 200),
  duration: z.string().trim().max(20).optional().default('1 hour'),
});