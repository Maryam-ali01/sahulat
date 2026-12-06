import { Router } from 'express';
import {
  applyAsProvider,
  getMyProviderProfile,
  getProviderAvailability,
  listProviderApplications,
  listVerifiedProviders,
  setMyAvailability,
  updateProviderVerification
} from '../controllers/providerController.js';
import { authenticate, authorize } from '../middleware/authenticate.js';
import { upload } from '../middleware/upload.js';

const router = Router();

router.get('/', listVerifiedProviders);
router.get('/:providerId/availability', getProviderAvailability);
router.post(
  '/application',
  authenticate,
  authorize('provider'),
  upload.array('documents', 5),
  applyAsProvider
);
router.get(
  '/me',
  authenticate,
  authorize('provider'),
  getMyProviderProfile
);
router.put(
  '/me/availability',
  authenticate,
  authorize('provider'),
  setMyAvailability
);
router.get(
  '/admin/applications',
  authenticate,
  authorize('admin'),
  listProviderApplications
);
router.patch(
  '/admin/applications/:id',
  authenticate,
  authorize('admin'),
  updateProviderVerification
);

export default router;
