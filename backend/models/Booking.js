import mongoose from 'mongoose';
import { generateReference } from '../utils/reference.js';

export const STATUSES = ['Pending', 'Approved', 'Completed', 'Rejected'];

const bookingSchema = new mongoose.Schema(
  {
    // The booking reference (BK-XXXXXXXX) is the document id.
    _id: { type: String, default: generateReference },
    customerName: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    phone: { type: String, required: true, trim: true, match: /^[0-9 +()-]{9,16}$/ },
    vehicleNumber: { type: String, required: true, trim: true, uppercase: true, match: /^[A-Za-z0-9 -]{3,12}$/ },
    serviceType: { type: String, required: true, trim: true, maxlength: 60 },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    time: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    status: { type: String, enum: STATUSES, default: 'Pending' },
    notes: { type: String, trim: true, maxlength: 300, default: '' },
    // Internal slot lock - see the unique index below. Hidden from API responses.
    slotNo: { type: Number, required: true, min: 1 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false },
);

/**
 * Double-booking protection that cannot be raced: every booking that occupies a bay takes a numbered slot (1..BAYS)
 * and the database refuses two active bookings with the same date + time + slot number. Rejected bookings set
 * active=false, which frees their bay again.
 */
bookingSchema.index({ date: 1, time: 1, slotNo: 1 }, { unique: true, partialFilterExpression: { active: true } });
bookingSchema.index({ createdAt: -1 });
bookingSchema.index({ status: 1, date: 1 });

bookingSchema.set('toJSON', { transform: (doc, ret) => { delete ret.slotNo; delete ret.active; return ret; } });

export default mongoose.model('Booking', bookingSchema);