import client from './client.js';
import * as mock from './mock.js';

/**
 * Single entry point for every API call. Pages never talk to axios or the mock directly,
 * so moving from the demo data to the real backend is a one line change (.env).
 */
export const isMock = import.meta.env.VITE_USE_MOCK !== 'false';
const data = (p) => p.then((r) => r.data);

const real = {
  authApi: {
    login: (body) => data(client.post('/auth/login', body)),
  },
  bookingsApi: {
    create: (body) => data(client.post('/bookings', body)),
    list: () => data(client.get('/bookings')),
    get: (id) => data(client.get(`/bookings/${encodeURIComponent(id)}`)),
    updateStatus: (id, status) => data(client.put(`/bookings/${encodeURIComponent(id)}/status`, { status })),
    remove: (id) => data(client.delete(`/bookings/${encodeURIComponent(id)}`)),
    // Optional endpoint (see backend/README.md). If the backend does not have it yet, every slot is shown as free.
    availability: (date) => data(client.get('/bookings/availability', { params: { date } })).catch(() => ({ date, booked: [] })),
  },
  servicesApi: {
    list: () => data(client.get('/services')),
    create: (body) => data(client.post('/services', body)),
  },
};

export const authApi = isMock ? mock.authApi : real.authApi;
export const bookingsApi = isMock ? mock.bookingsApi : real.bookingsApi;
export const servicesApi = isMock ? mock.servicesApi : real.servicesApi;
export const resetDemoData = mock.resetMockData;
