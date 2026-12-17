import ServiceCategory from '../models/ServiceCategory.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

/** GET /api/services (public) */
export const listServices = asyncHandler(async (req, res) => {
  res.json(await ServiceCategory.find().sort({ createdAt: 1 }));
});

/** POST /api/services (admin) { name, description, duration? } */
export const createService = asyncHandler(async (req, res) => {
  const { name, description, duration } = req.validated.body;
  try {
    res.status(201).json(await ServiceCategory.create({ name, description, duration }));
  } catch (err) {
    if (err.code === 11000) throw new AppError(409, 'A service with this name already exists');
    throw err;
  }
});