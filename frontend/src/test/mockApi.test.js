import { authApi, bookingsApi, servicesApi } from './mockApi.js';
import { addDaysISO } from '../utils/format.js';

const payload = (over = {}) => ({ customerName: 'Test User', phone: '077 000 0000', vehicleNumber: 'TST-0001', serviceType: 'Oil Change', date: addDaysISO(40), time: '10:30', ...over });

describe('demo API (mirrors the REST contract)', () => {
  it('logs in with the demo admin and rejects wrong credentials', async () => {
    const ok = await authApi.login({ username: 'admin', password: 'admin123' });
    expect(ok.token).toBeTruthy();
    await expect(authApi.login({ username: 'admin', password: 'nope' })).rejects.toMatchObject({ status: 401 });
  });

  it('creates a Pending booking and finds it by id (case-insensitive)', async () => {
    const b = await bookingsApi.create(payload());
    expect(b.status).toBe('Pending');
    const found = await bookingsApi.get(b._id.toLowerCase());
    expect(found.customerName).toBe('Test User');
  });

  it('validates required fields', async () => {
    await expect(bookingsApi.create(payload({ phone: '' }))).rejects.toMatchObject({ status: 400 });
  });

  it('updates status, rejects invalid status, and deletes', async () => {
    const b = await bookingsApi.create(payload({ time: '09:30' }));
    expect((await bookingsApi.updateStatus(b._id, 'Approved')).status).toBe('Approved');
    await expect(bookingsApi.updateStatus(b._id, 'Nope')).rejects.toMatchObject({ status: 400 });
    await bookingsApi.remove(b._id);
    await expect(bookingsApi.get(b._id)).rejects.toMatchObject({ status: 404 });
  });

  it('prevents double booking once every bay in a slot is used', async () => {
    const date = addDaysISO(50);
    await bookingsApi.create(payload({ date, time: '14:00', vehicleNumber: 'AAA-1' }));
    await bookingsApi.create(payload({ date, time: '14:00', vehicleNumber: 'AAA-2' }));
    expect((await bookingsApi.availability(date)).booked).toContain('14:00');
    await expect(bookingsApi.create(payload({ date, time: '14:00', vehicleNumber: 'AAA-3' }))).rejects.toMatchObject({ status: 409 });
  });

  it('lists services and blocks duplicate names', async () => {
    expect((await servicesApi.list()).length).toBeGreaterThanOrEqual(5);
    const s = await servicesApi.create({ name: 'Wheel Alignment', description: 'Four-wheel laser alignment', duration: '1 hour' });
    expect(s.name).toBe('Wheel Alignment');
    await expect(servicesApi.create({ name: 'wheel alignment', description: 'duplicate attempt here' })).rejects.toMatchObject({ status: 409 });
  });
});