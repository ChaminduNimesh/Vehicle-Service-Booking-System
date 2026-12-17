
import { randomInt } from 'node:crypto';

// No 0/O/1/I so references are easy to read out over the phone.
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

/**
 * Booking reference, e.g. BK-7QK4M9TX. It is also the booking's _id, so customers can track a booking with it.
 * 8 random characters (about 8.5e11 combinations) make references impossible to guess, and the public lookup is rate limited.
 */
export const generateReference = () => `BK-${Array.from({ length: 8 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('')}`;