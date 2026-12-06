import { Router } from 'express';
import {
  cancelBooking,
  createBooking,
  getBooking,
  listBookings,
  updateBookingStatus
} from '../controllers/bookingController.js';
import { authenticate, authorize } from '../middleware/authenticate.js';

const router = Router();

router.use(authenticate);
router.get('/', listBookings);
router.post('/', authorize('customer'), createBooking);
router.get('/:id', getBooking);
router.patch('/:id/status', authorize('provider', 'admin'), updateBookingStatus);
router.post('/:id/cancel', authorize('customer'), cancelBooking);

export default router;
