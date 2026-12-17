import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import routes from './routes/index.js';
import { apiLimiter } from './middleware/rateLimiters.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import AppError from './utils/AppError.js';

const app = express();

app.disable('x-powered-by');
if (env.isProd) app.set('trust proxy', 1); // Render / Railway sit behind a proxy; needed for correct rate limiting

app.use(helmet());
app.use(cors({
  origin(origin, cb) {
    if (!origin || env.clientUrls.includes(origin)) return cb(null, true);
    return cb(new AppError(403, 'This origin is not allowed to call the API'));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
if (env.nodeEnv !== 'test') app.use(morgan(env.isProd ? 'combined' : 'dev'));
app.use(express.json({ limit: '20kb' }));

app.get('/', (req, res) => res.json({ name: 'Vehicle Service Booking API', docs: '/api/health' }));
app.use('/api', apiLimiter, routes);

app.use(notFound);
app.use(errorHandler);

export default app;