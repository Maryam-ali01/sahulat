import { Router } from 'express';
import {
  exportBookingReport,
  getDashboard,
  listCustomers,
  searchBookings
} from '../controllers/adminController.js';
import {
  adminSetServiceActive,
  listAllServices
} from '../controllers/serviceController.js';
import { authenticate, authorize } from '../middleware/authenticate.js';

const router = Router();

router.use(authenticate, authorize('admin'));
router.get('/dashboard', getDashboard);
router.get('/customers', listCustomers);
router.get('/bookings', searchBookings);
router.get('/reports/bookings.csv', exportBookingReport);
router.get('/services', listAllServices);
router.patch('/services/:id/active', adminSetServiceActive);

export default router;
