import request from 'supertest';
import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { nextSunday, openDate, startTestDb } from './helpers.js';

let app; let db; let User; let Booking; let ServiceCategory; let connectDB;
let token;

const booking = (over = {}) => ({
  customerName: 'Nimal Perera', phone: '077 123 4567', vehicleNumber: 'cab-1234',
  serviceType: 'Oil Change', date: openDate(2), time: '10:30', notes: 'Strange noise', ...over,
});
const auth = () => ({ Authorization: `Bearer ${token}` });
const createBooking = (over) => request(app).post('/api/bookings').send(booking(over));

beforeAll(async () => {
  db = await startTestDb();
  ({ default: app } = await import('../app.js'));
  ({ connectDB } = await import('../config/db.js'));
  ({ default: User } = await import('../models/User.js'));
  ({ default: Booking } = await import('../models/Booking.js'));
  ({ default: ServiceCategory } = await import('../models/ServiceCategory.js'));
  await connectDB(db.uri);
});
afterAll(async () => { await db.stop(); });

beforeEach(async () => {
  await Promise.all([User.deleteMany({}), Booking.deleteMany({}), ServiceCategory.deleteMany({})]);
  await User.create({ username: 'admin', password: 'correct-horse-battery', role: 'Admin' });
  await ServiceCategory.create({ name: 'Oil Change', description: 'Engine oil and filter replacement', duration: '30 min' });
  token = (await request(app).post('/api/auth/login').send({ username: 'admin', password: 'correct-horse-battery' })).body.token;
});

describe('health + basics', () => {
  it('reports the database is connected', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
  it('answers unknown routes with a JSON 404', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/not found/i);
  });
  it('rejects malformed JSON with 400', async () => {
    const res = await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{bad json');
    expect(res.status).toBe(400);
  });
});

describe('auth', () => {
  it('signs in with the right password and returns a token + user', async () => {
    const res = await request(app).post('/api/auth/login').send({ username: 'Admin', password: 'correct-horse-battery' });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user).toEqual({ username: 'admin', role: 'Admin' });
  });
  it('stores only a bcrypt hash of the password', async () => {
    const u = await User.findOne({ username: 'admin' }).select('+password');
    expect(u.password).not.toBe('correct-horse-battery');
    expect(u.password).toMatch(/^\$2[aby]\$/);
  });
  it('rejects a wrong password and an unknown user with the same message', async () => {
    const a = await request(app).post('/api/auth/login').send({ username: 'admin', password: 'wrong-password' });
    const b = await request(app).post('/api/auth/login').send({ username: 'ghost', password: 'whatever-123' });
    expect(a.status).toBe(401); expect(b.status).toBe(401);
    expect(a.body.message).toBe(b.body.message);
  });
  it('blocks NoSQL injection attempts in the login body', async () => {
    const res = await request(app).post('/api/auth/login').send({ username: { $ne: null }, password: { $ne: null } });
    expect(res.status).toBe(400);
  });
  it('requires a valid token on admin routes', async () => {
    expect((await request(app).get('/api/bookings')).status).toBe(401);
    expect((await request(app).get('/api/bookings').set('Authorization', 'Bearer not.a.token')).status).toBe(401);
    expect((await request(app).get('/api/auth/me').set(auth())).body.username).toBe('admin');
  });
});

describe('services', () => {
  it('lists services publicly', async () => {
    const res = await request(app).get('/api/services');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0]).toMatchObject({ name: 'Oil Change', duration: '30 min' });
  });
  it('lets an admin add a service and blocks everyone else', async () => {
    const body = { name: 'Wheel Alignment', description: 'Four-wheel laser alignment', duration: '1 hour' };
    expect((await request(app).post('/api/services').send(body)).status).toBe(401);
    const res = await request(app).post('/api/services').set(auth()).send(body);
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('Wheel Alignment');
    expect(await ServiceCategory.countDocuments()).toBe(2);
  });
  it('rejects duplicate names ignoring case, and invalid input', async () => {
    const dup = await request(app).post('/api/services').set(auth()).send({ name: 'oil change', description: 'duplicate attempt here' });
    expect(dup.status).toBe(409);
    const bad = await request(app).post('/api/services').set(auth()).send({ name: 'ab', description: 'short' });
    expect(bad.status).toBe(400);
  });
});

describe('creating bookings', () => {
  it('creates a Pending booking with a BK- reference and hides internal fields', async () => {
    const res = await createBooking();
    expect(res.status).toBe(201);
    expect(res.body._id).toMatch(/^BK-[2-9A-HJKMNP-Z]{8}$/);
    expect(res.body).toMatchObject({ customerName: 'Nimal Perera', vehicleNumber: 'CAB-1234', serviceType: 'Oil Change', status: 'Pending', time: '10:30' });
    expect(res.body.createdAt).toBeTruthy();
    expect(res.body).not.toHaveProperty('slotNo');
    expect(res.body).not.toHaveProperty('active');
    expect(await Booking.countDocuments()).toBe(1);
  });
  it('stores the canonical service name', async () => {
    const res = await createBooking({ serviceType: 'oil change' });
    expect(res.body.serviceType).toBe('Oil Change');
  });
  it('validates every field', async () => {
    expect((await createBooking({ customerName: 'A' })).status).toBe(400);
    expect((await createBooking({ phone: 'abc' })).status).toBe(400);
    expect((await createBooking({ vehicleNumber: '!!' })).status).toBe(400);
    expect((await createBooking({ date: '2026-13-45' })).status).toBe(400);
    expect((await createBooking({ time: '25:99' })).status).toBe(400);
    expect((await createBooking({ notes: 'x'.repeat(301) })).status).toBe(400);
    expect((await createBooking({ customerName: { $gt: '' } })).status).toBe(400);
    expect(await Booking.countDocuments()).toBe(0);
  });
  it('only accepts services that exist', async () => {
    const res = await createBooking({ serviceType: 'Time Travel' });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/available services/i);
  });
  it('rejects past dates, closed days and times that are not bookable slots', async () => {
    expect((await createBooking({ date: '2020-01-01' })).status).toBe(400);
    const sunday = await createBooking({ date: nextSunday() });
    expect(sunday.status).toBe(400);
    expect(sunday.body.message).toMatch(/closed/i);
    expect((await createBooking({ time: '12:00' })).status).toBe(400);
  });
});

describe('capacity and double booking', () => {
  it('allows 2 bookings per slot and refuses the 3rd', async () => {
    expect((await createBooking({ vehicleNumber: 'AAA-1' })).status).toBe(201);
    expect((await createBooking({ vehicleNumber: 'AAA-2' })).status).toBe(201);
    const third = await createBooking({ vehicleNumber: 'AAA-3' });
    expect(third.status).toBe(409);
    expect(third.body.message).toMatch(/slot/i);
    expect(await Booking.countDocuments()).toBe(2);
  });
  it('never over-books when many customers book the same slot at the same moment', async () => {
    const results = await Promise.all(Array.from({ length: 8 }, (_, i) => createBooking({ vehicleNumber: `RACE-${i}`, time: '14:00' })));
    const statuses = results.map((r) => r.status).sort();
    expect(statuses.filter((s) => s === 201)).toHaveLength(2);
    expect(statuses.filter((s) => s === 409)).toHaveLength(6);
    expect(await Booking.countDocuments({ time: '14:00' })).toBe(2);
  });
  it('reports full slots through the availability endpoint', async () => {
    const date = openDate(2);
    await createBooking({ vehicleNumber: 'AAA-1', date }); await createBooking({ vehicleNumber: 'AAA-2', date });
    await createBooking({ vehicleNumber: 'AAA-3', date, time: '09:30' });
    const res = await request(app).get('/api/bookings/availability').query({ date });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ date, booked: ['10:30'], closed: false });
    expect((await request(app).get('/api/bookings/availability').query({ date: nextSunday() })).body.closed).toBe(true);
    expect((await request(app).get('/api/bookings/availability').query({ date: 'nope' })).status).toBe(400);
  });
  it('frees the bay when a booking is rejected, and re-checks capacity when it is restored', async () => {
    const date = openDate(3);
    const a = (await createBooking({ vehicleNumber: 'AAA-1', date })).body;
    await createBooking({ vehicleNumber: 'AAA-2', date });
    expect((await createBooking({ vehicleNumber: 'AAA-3', date })).status).toBe(409);

    expect((await request(app).put(`/api/bookings/${a._id}/status`).set(auth()).send({ status: 'Rejected' })).body.status).toBe('Rejected');
    const refill = await createBooking({ vehicleNumber: 'AAA-3', date });
    expect(refill.status).toBe(201);

    const restore = await request(app).put(`/api/bookings/${a._id}/status`).set(auth()).send({ status: 'Pending' });
    expect(restore.status).toBe(409);
    await request(app).delete(`/api/bookings/${refill.body._id}`).set(auth());
    const restored = await request(app).put(`/api/bookings/${a._id}/status`).set(auth()).send({ status: 'Pending' });
    expect(restored.status).toBe(200);
    expect(restored.body.status).toBe('Pending');
  });
});

describe('reading bookings', () => {
  it('lets a customer look a booking up by reference (any letter case)', async () => {
    const created = (await createBooking()).body;
    const res = await request(app).get(`/api/bookings/${created._id.toLowerCase()}`);
    expect(res.status).toBe(200);
    expect(res.body._id).toBe(created._id);
    expect((await request(app).get('/api/bookings/BK-NOPENOPE')).status).toBe(404);
  });
  it('lists all bookings for admins only, newest first, with filters', async () => {
    await createBooking({ vehicleNumber: 'AAA-1', customerName: 'First Customer', time: '08:30' });
    const second = (await createBooking({ vehicleNumber: 'BBB-2', customerName: 'Second Customer', time: '09:30' })).body;
    await request(app).put(`/api/bookings/${second._id}/status`).set(auth()).send({ status: 'Approved' });

    const all = await request(app).get('/api/bookings').set(auth());
    expect(all.status).toBe(200);
    expect(all.body.map((b) => b.customerName)).toEqual(['Second Customer', 'First Customer']);
    expect((await request(app).get('/api/bookings').query({ status: 'Approved' }).set(auth())).body).toHaveLength(1);
    expect((await request(app).get('/api/bookings').query({ q: 'first' }).set(auth())).body).toHaveLength(1);
    expect((await request(app).get('/api/bookings').query({ q: '.*' }).set(auth())).body).toHaveLength(0);
    expect((await request(app).get('/api/bookings').query({ status: 'Bogus' }).set(auth())).status).toBe(400);
  });
});

describe('managing bookings (admin)', () => {
  it('updates status through the allowed values only', async () => {
    const b = (await createBooking()).body;
    for (const status of ['Approved', 'Completed']) {
      const res = await request(app).put(`/api/bookings/${b._id}/status`).set(auth()).send({ status });
      expect(res.status).toBe(200);
      expect(res.body.status).toBe(status);
    }
    expect((await request(app).put(`/api/bookings/${b._id}/status`).set(auth()).send({ status: 'Done' })).status).toBe(400);
    expect((await request(app).put(`/api/bookings/${b._id}/status`).send({ status: 'Approved' })).status).toBe(401);
    expect((await request(app).put('/api/bookings/BK-MISSING1/status').set(auth()).send({ status: 'Approved' })).status).toBe(404);
  });
  it('deletes a booking and 404s afterwards', async () => {
    const b = (await createBooking()).body;
    expect((await request(app).delete(`/api/bookings/${b._id}`)).status).toBe(401);
    expect((await request(app).delete(`/api/bookings/${b._id}`).set(auth())).body.message).toBe('Booking deleted');
    expect((await request(app).get(`/api/bookings/${b._id}`)).status).toBe(404);
    expect((await request(app).delete(`/api/bookings/${b._id}`).set(auth())).status).toBe(404);
  });
});

describe('browser access (CORS)', () => {
  it('allows the configured frontend and blocks other origins', async () => {
    const ok = await request(app).get('/api/services').set('Origin', 'http://localhost:5173');
    expect(ok.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    const bad = await request(app).get('/api/services').set('Origin', 'https://evil.example');
    expect(bad.status).toBe(403);
  });
});

afterAll(() => mongoose.connection.close().catch(() => {}));