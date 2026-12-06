import { Router } from 'express';
import {
  createService,
  getService,
  listServices,
  setServiceActive,
  updateService
} from '../controllers/serviceController.js';
import { authenticate, authorize } from '../middleware/authenticate.js';

const router = Router();

router.get('/', listServices);
router.get('/:id', getService);
router.post('/', authenticate, authorize('provider'), createService);
router.patch('/:id', authenticate, authorize('provider'), updateService);
router.patch('/:id/active', authenticate, authorize('provider'), setServiceActive);

export default router;
