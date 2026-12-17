import { env } from '../config/env.js';
import AppError from '../utils/AppError.js';

export const notFound = (req, res, next) => next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`));

// Every failure leaves the API as { message } (plus optional { errors }), which is what the React app reads.
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  let status = err.status || err.statusCode || 500;
  let message = err.message;
  let details = err.details;

  if (err.type === 'entity.parse.failed') { status = 400; message = 'Request body is not valid JSON'; }
  else if (err.type === 'entity.too.large') { status = 413; message = 'Request body is too large'; }
  else if (err.name === 'ValidationError' && err.errors) { status = 400; details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message })); message = details[0].message; }
  else if (err.code === 11000) { status = 409; message = 'That record already exists'; }
  else if (err.name === 'CastError') { status = 400; message = 'Invalid value supplied'; }
  else if (!err.isAppError && status < 500 && !err.expose) { status = 500; }

  if (status >= 500) {
    console.error(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`, err);
    if (env.isProd) message = 'Something went wrong on our side. Please try again.';
  }
  res.status(status).json({ message, ...(details ? { errors: details } : {}) });
};