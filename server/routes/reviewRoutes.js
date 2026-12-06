import { Router } from 'express';
import {
  createReview,
  listProviderReviews
} from '../controllers/reviewController.js';
import { authenticate, authorize } from '../middleware/authenticate.js';

const router = Router();

router.get('/providers/:providerId', listProviderReviews);
router.post(
  '/bookings/:bookingId',
  authenticate,
  authorize('customer'),
  createReview
);

export default router;
