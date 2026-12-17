import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true, lowercase: true, minlength: 3, maxlength: 40 },
    password: { type: String, required: true, minlength: 8, select: false },
    role: { type: String, enum: ['Admin'], default: 'Admin' },
  },
  { timestamps: true, versionKey: false },
);

// Passwords are only ever stored as bcrypt hashes.
userSchema.pre('save', async function hash(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, env.bcryptRounds);
  return next();
});

userSchema.set('toJSON', { transform: (doc, ret) => { delete ret.password; return ret; } });

export default mongoose.model('User', userSchema);