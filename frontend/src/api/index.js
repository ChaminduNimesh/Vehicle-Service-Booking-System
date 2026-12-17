import client from './client.js';

/**
 * Single entry point for every API call. Pages never talk to axios directly.
 * All data comes from the real Express + MongoDB backend (see backend/README.md).
 */
const data = (p) => p.then((r) => r.data);

export const authApi = {
  login: (body) => data(client.post('/auth/login', body)),
};

export const bookingsApi = {
  create: (body) => data(client.post('/bookings', body)),
  list: () => data(client.get('/bookings')),
  get: (id) => data(client.get(`/bookings/${encodeURIComponent(id)}`)),
  updateStatus: (id, status) => data(client.put(`/bookings/${encodeURIComponent(id)}/status`, { status })),
  remove: (id) => data(client.delete(`/bookings/${encodeURIComponent(id)}`)),
  // Which time slots on a date are full. If the call fails every slot is shown as free;
  // the server still refuses a double booking with a 409.
  availability: (date) => data(client.get('/bookings/availability', { params: { date } })).catch(() => ({ date, booked: [] })),
};

export const servicesApi = {
  list: () => data(client.get('/services')),
  create: (body) => data(client.post('/services', body)),
};