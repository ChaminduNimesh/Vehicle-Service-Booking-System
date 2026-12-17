import Booking from '../models/Booking.js';
import ServiceCategory from '../models/ServiceCategory.js';
import { env } from '../config/env.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { generateReference } from '../utils/reference.js';
import { nowInTimezone, weekdayOf } from '../utils/dates.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const normaliseId = (id) => id.trim().toUpperCase();
const SLOT_TAKEN = 'That time slot was just taken. Please choose another.';

/** The workshop rules a booking has to satisfy before it is accepted. */
function assertBookable({ date, time }) {
  if (!env.timeSlots.includes(time)) throw new AppError(400, `Choose one of the available times: ${env.timeSlots.join(', ')}`);
  if (env.closedWeekdays.includes(weekdayOf(date))) throw new AppError(400, 'We are closed on that day. Please choose another date.');
  const now = nowInTimezone();
  if (date < now.date) throw new AppError(400, 'Choose today or a future date');
  if (date === now.date && time <= now.time) throw new AppError(400, 'That time has already passed. Please choose a later time.');
}

/** POST /api/bookings (public) */
export const createBooking = asyncHandler(async (req, res) => {
  const data = req.validated.body;
  assertBookable(data);

  // Only services that really exist can be booked; the stored spelling is used.
  const service = await ServiceCategory.findOne({ name: data.serviceType }).collation({ locale: 'en', strength: 2 });
  if (!service) throw new AppError(400, 'Please choose one of the available services');

  // Try bay 1..N. The unique index on (date, time, slotNo) makes this safe even when many customers book at once.
  for (let slotNo = 1; slotNo <= env.bays; slotNo += 1) {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        const booking = await Booking.create({ ...data, serviceType: service.name, _id: generateReference(), slotNo });
        return res.status(201).json(booking);
      } catch (err) {
        if (err.code !== 11000) throw err;
        if (err.keyPattern && err.keyPattern._id) continue; // reference clash: pick a new reference, same bay
        break; // this bay is taken: try the next one
      }
    }
  }
  throw new AppError(409, SLOT_TAKEN);
});

/** GET /api/bookings (admin) - optional ?status=&date=&q=&limit= */
export const listBookings = asyncHandler(async (req, res) => {
  const { status, date, q, limit } = req.validated.query;
  const filter = {};
  if (status) filter.status = status;
  if (date) filter.date = date;
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ customerName: rx }, { phone: rx }, { vehicleNumber: rx }, { _id: rx }];
  }
  res.json(await Booking.find(filter).sort({ createdAt: -1 }).limit(limit));
});

/** GET /api/bookings/:id (public) - the reference is the secret that lets a customer see their booking */
export const getBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(normaliseId(req.validated.params.id));
  if (!booking) throw new AppError(404, 'Booking not found');
  res.json(booking);
});

/** PUT /api/bookings/:id/status (admin) { status } */
export const updateStatus = asyncHandler(async (req, res) => {
  const id = normaliseId(req.validated.params.id);
  const { status } = req.validated.body;
  const booking = await Booking.findById(id);
  if (!booking) throw new AppError(404, 'Booking not found');
  if (booking.status === status) return res.json(booking);

  // Rejecting frees the bay; bringing a rejected booking back has to win a bay again.
  if (status === 'Rejected') {
    return res.json(await Booking.findByIdAndUpdate(id, { status, active: false }, { new: true }));
  }
  if (booking.status === 'Rejected') {
    for (let slotNo = 1; slotNo <= env.bays; slotNo += 1) {
      try {
        const updated = await Booking.findOneAndUpdate({ _id: id, status: 'Rejected' }, { status, active: true, slotNo }, { new: true });
        if (!updated) throw new AppError(409, 'This booking was changed by someone else. Please refresh.');
        return res.json(updated);
      } catch (err) {
        if (err.code !== 11000) throw err;
      }
    }
    throw new AppError(409, 'That time slot has since been taken, so this booking cannot be restored.');
  }
  return res.json(await Booking.findByIdAndUpdate(id, { status }, { new: true }));
});

/** DELETE /api/bookings/:id (admin) */
export const deleteBooking = asyncHandler(async (req, res) => {
  const deleted = await Booking.findByIdAndDelete(normaliseId(req.validated.params.id));
  if (!deleted) throw new AppError(404, 'Booking not found');
  res.json({ message: 'Booking deleted' });
});

/** GET /api/bookings/availability?date=YYYY-MM-DD (public) -> { date, booked: [times that are full], closed } */
export const getAvailability = asyncHandler(async (req, res) => {
  const { date } = req.validated.query;
  if (env.closedWeekdays.includes(weekdayOf(date))) return res.json({ date, booked: [], closed: true });
  const usage = await Booking.aggregate([
    { $match: { date, active: true } },
    { $group: { _id: '$time', count: { $sum: 1 } } },
  ]);
  res.json({ date, booked: usage.filter((u) => u.count >= env.bays).map((u) => u._id).sort(), closed: false });
});