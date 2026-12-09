export const STATUSES = ['Pending', 'Approved', 'Completed', 'Rejected'];

// Bookable time slots and the weekdays the workshop is closed (0 = Sunday).
export const TIME_SLOTS = ['08:30', '09:30', '10:30', '11:30', '13:00', '14:00', '15:00', '16:00'];
export const CLOSED_WEEKDAYS = [0];

export const STATUS_HELP = {
  Pending: 'Waiting for the workshop to confirm your slot.',
  Approved: 'Your slot is confirmed. Please arrive 10 minutes early.',
  Completed: 'Your service is complete. Thank you!',
  Rejected: 'This slot was declined. Please book a different time.',
};

const SERVICE_IMAGES = {
  'oil change': 'oil-change',
  'full service': 'full-service',
  'brake inspection': 'brake-inspection',
  'tyre rotation': 'tyre-rotation',
  'ac repair': 'ac-repair',
};
export const serviceImage = (name = '') => `/images/${SERVICE_IMAGES[name.toLowerCase()] || 'workshop'}.jpg`;
