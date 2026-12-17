import { Router } from 'express';
import { createBooking, deleteBooking, getAvailability, getBooking, listBookings, updateStatus } from '../controllers/bookingController.js';
import { protect, restrictTo } from '../middleware/auth.js';
import { createBookingLimiter, lookupLimiter } from '../middleware/rateLimiters.js';
import { validate } from '../middleware/validate.js';
import { availabilityQuery, createBookingBody, idParams, listQuery, statusBody } from '../validators/schemas.js';

const router = Router();
const admin = [protect, restrictTo('Admin')];

// Public: customers
router.get('/availability', lookupLimiter, validate({ query: availabilityQuery }), getAvailability); // must stay above /:id
router.post('/', createBookingLimiter, validate({ body: createBookingBody }), createBooking);
router.get('/:id', lookupLimiter, validate({ params: idParams }), getBooking);

// Admin only
router.get('/', ...admin, validate({ query: listQuery }), listBookings);
router.put('/:id/status', ...admin, validate({ params: idParams, body: statusBody }), updateStatus);
router.delete('/:id', ...admin, validate({ params: idParams }), deleteBooking);

export default router;