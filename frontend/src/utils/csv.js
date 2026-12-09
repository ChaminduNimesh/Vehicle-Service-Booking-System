import { shortRef } from './format.js';

export function downloadBookingsCSV(rows) {
  const head = ['Reference', 'Customer', 'Phone', 'Vehicle', 'Service', 'Date', 'Time', 'Status', 'Created'];
  const body = rows.map((b) => [shortRef(b._id), b.customerName, b.phone, b.vehicleNumber, b.serviceType, b.date, b.time, b.status, b.createdAt]);
  const csv = [head, ...body].map((r) => r.map((x) => `"${String(x ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'bookings.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
