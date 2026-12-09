import { shortRef } from './format.js';

/** Downloads an .ics file so the customer can add the appointment to their calendar. */
export function downloadICS(b) {
  const z = (n) => String(n).padStart(2, '0');
  const day = b.date.replace(/-/g, '');
  const [h, m] = b.time.split(':').map(Number);
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DriveCare//Booking//EN', 'BEGIN:VEVENT',
    `UID:${b._id}@drivecare`,
    `DTSTART:${day}T${z(h)}${z(m)}00`,
    `DTEND:${day}T${z(h + 1)}${z(m)}00`,
    `SUMMARY:${b.serviceType} at DriveCare Auto Service`,
    `DESCRIPTION:Booking ${shortRef(b._id)} for vehicle ${b.vehicleNumber}`,
    'END:VEVENT', 'END:VCALENDAR',
  ];
  const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${shortRef(b._id)}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
