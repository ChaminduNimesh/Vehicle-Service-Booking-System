const pad = (n) => String(n).padStart(2, '0');

export const toISODate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayISO = () => toISODate(new Date());
export const addDaysISO = (n, from = new Date()) => {
  const d = new Date(from);
  d.setDate(d.getDate() + n);
  return toISODate(d);
};
export const parseISO = (s) => new Date(`${s}T00:00:00`);
export const weekdayOf = (iso) => parseISO(iso).getDay();

export const formatDate = (s) =>
  s ? parseISO(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
export const formatWeekday = (s) => parseISO(s).toLocaleDateString('en-GB', { weekday: 'short' });

export const formatTime12 = (t) => {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  return `${h % 12 || 12}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`;
};

export const formatDateTime = (v) =>
  new Date(v)
    .toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true })
    .replace(',', ' ·');

/** Human friendly booking reference. Mock ids already look like BK-1234; Mongo ids use their last 6 characters. */
export const shortRef = (id) => {
  if (!id) return '';
  const s = String(id);
  return s.startsWith('BK-') ? s : `BK-${s.slice(-6).toUpperCase()}`;
};

export const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
