import { Router } from 'express';
import { createService, listServices } from '../controllers/serviceController.js';
import { protect, restrictTo } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { serviceBody } from '../validators/schemas.js';

const router = Router();
router.get('/', listServices);
router.post('/', protect, restrictTo('Admin'), validate({ body: serviceBody }), createService);
export default router;