import mongoose from 'mongoose';

/**
 * Tests run against a REAL MongoDB.
 *  - Set MONGO_URI_TEST to use a database you already run (it is wiped after the run, so use a throwaway database name), or
 *  - leave it unset and mongodb-memory-server downloads and starts a temporary MongoDB for you.
 */
export async function startTestDb() {
  let uri = process.env.MONGO_URI_TEST;
  let memory;
  if (!uri) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memory = await MongoMemoryServer.create();
    uri = memory.getUri('vehicle_service_test');
  }
  return {
    uri,
    async stop() {
      if (mongoose.connection.readyState === 1) await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
      if (memory) await memory.stop();
    },
  };
}

/** The next `count`-th open (non-Sunday) date, as YYYY-MM-DD, starting tomorrow. */
export function openDate(count = 1) {
  const d = new Date();
  let found = 0;
  while (found < count) {
    d.setUTCDate(d.getUTCDate() + 1);
    if (d.getUTCDay() !== 0) found += 1;
  }
  return d.toISOString().slice(0, 10);
}

export function nextSunday() {
  const d = new Date();
  do { d.setUTCDate(d.getUTCDate() + 1); } while (d.getUTCDay() !== 0);
  return d.toISOString().slice(0, 10);
}