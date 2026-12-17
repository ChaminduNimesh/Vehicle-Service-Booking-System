// Creates (or, with --reset, updates the password of) the admin account.
//   ADMIN_USERNAME=admin ADMIN_PASSWORD='a-strong-password' npm run create-admin
//   npm run create-admin -- --reset      (change the password of an existing admin)
import { connectDB, disconnectDB } from '../config/db.js';
import User from '../models/User.js';

const username = (process.env.ADMIN_USERNAME || 'admin').trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || '';
const reset = process.argv.includes('--reset');

async function run() {
  if (password.length < 8) throw new Error('Set ADMIN_PASSWORD (at least 8 characters) in .env or on the command line.');
  await connectDB();
  const existing = await User.findOne({ username });
  if (existing && !reset) {
    console.log(`Admin "${username}" already exists. Use --reset to change its password.`);
  } else if (existing) {
    existing.password = password;
    await existing.save();
    console.log(`Password updated for admin "${username}".`);
  } else {
    await User.create({ username, password, role: 'Admin' });
    console.log(`Admin "${username}" created. You can now sign in.`);
  }
}

run().catch((e) => { console.error(e.message); process.exitCode = 1; }).finally(disconnectDB);