import { Router } from 'express';
import { login, me } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rateLimiters.js';
import { validate } from '../middleware/validate.js';
import { loginBody } from '../validators/schemas.js';

const router = Router();
router.post('/login', loginLimiter, validate({ body: loginBody }), login);
router.get('/me', protect, me);
export default router;