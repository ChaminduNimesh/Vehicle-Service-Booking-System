import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { env } from '../config/env.js';
import { signToken } from '../middleware/auth.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

// Compared against when the username does not exist, so response time does not reveal which usernames are real.
const DUMMY_HASH = bcrypt.hashSync('timing-safe-placeholder', env.bcryptRounds);

/** POST /api/auth/login  { username, password } -> { token, user } */
export const login = asyncHandler(async (req, res) => {
  const { username, password } = req.validated.body;
  const user = await User.findOne({ username: username.toLowerCase() }).select('+password');
  const ok = await bcrypt.compare(password, user ? user.password : DUMMY_HASH);
  if (!user || !ok) throw new AppError(401, 'Invalid username or password');
  res.json({ token: signToken(user), user: { username: user.username, role: user.role } });
});

/** GET /api/auth/me -> the signed-in admin */
export const me = (req, res) => res.json({ username: req.user.username, role: req.user.role });