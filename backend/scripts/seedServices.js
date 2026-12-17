// OPTIONAL: adds the standard service categories if they are missing. You can also add them in the admin "Services" page.
import { connectDB, disconnectDB } from '../config/db.js';
import ServiceCategory from '../models/ServiceCategory.js';

const SERVICES = [
  { name: 'Oil Change', description: 'Engine oil and filter replacement', duration: '30 min' },
  { name: 'Full Service', description: 'Complete inspection, fluids and filters', duration: '3 hours' },
  { name: 'Brake Inspection', description: 'Pads, discs and brake fluid check', duration: '1 hour' },
  { name: 'Tyre Rotation', description: 'Rotation and pressure balancing', duration: '45 min' },
  { name: 'AC Repair', description: 'Cooling diagnosis and gas refill', duration: '2 hours' },
];

async function run() {
  await connectDB();
  let added = 0;
  for (const s of SERVICES) {
    const exists = await ServiceCategory.findOne({ name: s.name }).collation({ locale: 'en', strength: 2 });
    if (!exists) { await ServiceCategory.create(s); added += 1; }
  }
  console.log(`${added} service categor${added === 1 ? 'y' : 'ies'} added, ${SERVICES.length - added} already existed.`);
}

run().catch((e) => { console.error(e.message); process.exitCode = 1; }).finally(disconnectDB);