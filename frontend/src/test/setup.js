import '@testing-library/jest-dom/vitest';
import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';

// Automated UI tests use a stand-in API instead of a real server/database.
vi.mock('../api/index.js', async () => {
  const m = await import('./mockApi.js');
  return { authApi: m.authApi, bookingsApi: m.bookingsApi, servicesApi: m.servicesApi };
});

// jsdom does not implement these browser APIs that the UI uses.
class IO { observe() {} unobserve() {} disconnect() {} }
globalThis.IntersectionObserver = globalThis.IntersectionObserver || IO;
window.matchMedia = window.matchMedia || ((q) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
window.scrollTo = () => {};

afterEach(() => { cleanup(); localStorage.clear(); });