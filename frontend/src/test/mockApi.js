/**
 * TEST-ONLY stand-in for the real API. The automated UI tests swap it in for src/api/index.js (see setup.js),
 * so tests never need a database. The real app never imports this file.
 */
import { addDaysISO } from '../utils/format.js';

const KEY = 'vsb_mock_db';
const DELAY = Number(import.meta.env.VITE_MOCK_DELAY ?? 450);
const BAYS = 2; // bookings allowed in the same time slot
const sleep = (ms = DELAY) => new Promise((r) => setTimeout(r, ms ? ms + Math.random() * (ms / 2) : 0));
const httpError = (status, message) => Object.assign(new Error(message), { status });

function seed() {
  const services = [
    { _id: 'sv1', name: 'Oil Change', description: 'Engine oil and filter replacement', duration: '30 min' },
    { _id: 'sv2', name: 'Full Service', description: 'Complete inspection, fluids and filters', duration: '3 hours' },
    { _id: 'sv3', name: 'Brake Inspection', description: 'Pads, discs and brake fluid check', duration: '1 hour' },
    { _id: 'sv4', name: 'Tyre Rotation', description: 'Rotation and pressure balancing', duration: '45 min' },
    { _id: 'sv5', name: 'AC Repair', description: 'Cooling diagnosis and gas refill', duration: '2 hours' },
  ];
  const names = ['John Perera', 'Ayesha Fernando', 'Ravi Kumar', 'Sahan Silva', 'Maya Jayasuriya', 'Dilan Jayawardena', 'Hasini Perera', 'Tharindu Silva', 'Nadeesha Fernando', 'Ishara Gunasekara', 'Kasun Bandara', 'Lakmal Wickrama'];
  const offsets = [5, 0, 0, 1, 2, -1, -1, -2, -3, -4, -5, -6];
  const statuses = ['Pending', 'Approved', 'Pending', 'Pending', 'Rejected', 'Completed', 'Completed', 'Completed', 'Completed', 'Completed', 'Completed', 'Completed'];
  const times = ['10:30', '09:00', '11:30', '10:00', '08:30', '14:00', '15:30', '09:30', '13:00', '16:00', '11:30', '10:30'];
  const plates = ['CAB-1234', 'KP-4521', 'WP-9087', 'NC-3310', 'CAD-7712', 'ABC-2037', 'XYZ-5521', 'BCD-8841', 'QRS-1209', 'LMN-6633', 'GHK-4410', 'PRT-9021'];
  const bookings = names.map((customerName, i) => ({
    _id: i ? `BK-${4100 + i * 37}` : 'BK-4821',
    customerName,
    phone: i ? `07${(i % 8) + 1} ${100 + i * 37} ${1000 + i * 91}` : '077 123 4567',
    vehicleNumber: plates[i],
    serviceType: i ? services[i % 5].name : 'Full Service',
    date: addDaysISO(offsets[i]),
    time: times[i],
    status: statuses[i],
    notes: '',
    createdAt: new Date(Date.now() - i * 36e5 * 5 - 6e5).toISOString(),
  }));
  return { services, bookings };
}

const save = (db) => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* storage full or blocked */ } };
function load() {
  try {
    const db = JSON.parse(localStorage.getItem(KEY));
    if (db?.bookings && db?.services) return db;
  } catch { /* fall through to seed */ }
  const db = seed();
  save(db);
  return db;
}

export const resetMockData = () => { try { localStorage.removeItem(KEY); } catch { /* ignore */ } };

export const authApi = {
  async login({ username, password }) {
    await sleep();
    if (username?.trim() === 'admin' && password === 'admin123') {
      return { token: `mock.${Date.now()}`, user: { username: 'admin', role: 'Admin' } };
    }
    throw httpError(401, 'Invalid username or password');
  },
};

export const bookingsApi = {
  async create(payload) {
    await sleep();
    const need = ['customerName', 'phone', 'vehicleNumber', 'serviceType', 'date', 'time'];
    const missing = need.filter((k) => !String(payload?.[k] ?? '').trim());
    if (missing.length) throw httpError(400, `Missing: ${missing.join(', ')}`);
    const db = load();
    const used = db.bookings.filter((b) => b.date === payload.date && b.time === payload.time && b.status !== 'Rejected').length;
    if (used >= BAYS) throw httpError(409, 'That time slot was just taken. Please choose another.');
    let id;
    do { id = `BK-${1000 + Math.floor(Math.random() * 9000)}`; } while (db.bookings.some((b) => b._id === id));
    const booking = { _id: id, ...payload, status: 'Pending', createdAt: new Date().toISOString() };
    db.bookings.unshift(booking);
    save(db);
    return booking;
  },
  async list() {
    await sleep();
    return [...load().bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  async get(id) {
    await sleep();
    const key = String(id || '').trim().toUpperCase();
    const b = load().bookings.find((x) => x._id.toUpperCase() === key);
    if (!b) throw httpError(404, 'Booking not found');
    return b;
  },
  async updateStatus(id, status) {
    await sleep(DELAY / 2);
    if (!['Pending', 'Approved', 'Completed', 'Rejected'].includes(status)) throw httpError(400, 'Invalid status');
    const db = load();
    const b = db.bookings.find((x) => x._id === id);
    if (!b) throw httpError(404, 'Booking not found');
    b.status = status;
    save(db);
    return b;
  },
  async remove(id) {
    await sleep(DELAY / 2);
    const db = load();
    if (!db.bookings.some((x) => x._id === id)) throw httpError(404, 'Booking not found');
    db.bookings = db.bookings.filter((x) => x._id !== id);
    save(db);
    return { message: 'Booking deleted' };
  },
  /** Which time slots on a date are already full. */
  async availability(date) {
    await sleep(DELAY / 2);
    const count = {};
    load().bookings.filter((b) => b.date === date && b.status !== 'Rejected').forEach((b) => { count[b.time] = (count[b.time] || 0) + 1; });
    return { date, booked: Object.keys(count).filter((t) => count[t] >= BAYS) };
  },
};

export const servicesApi = {
  async list() {
    await sleep();
    return [...load().services];
  },
  async create({ name, description, duration }) {
    await sleep();
    const db = load();
    if (db.services.some((s) => s.name.toLowerCase() === String(name).trim().toLowerCase())) throw httpError(409, 'A service with this name already exists');
    const service = { _id: `sv${Date.now()}`, name: name.trim(), description: description.trim(), duration: duration || '1 hour' };
    db.services.push(service);
    save(db);
    return service;
  },
};