import { Router } from 'express';
import {
  addDemoWalletCredit,
  getBookingReceipt,
  getMyWallet,
  payForBooking
} from '../controllers/walletController.js';
import { authenticate, authorize } from '../middleware/authenticate.js';

const router = Router();

router.use(authenticate);
router.get('/', getMyWallet);
router.post('/demo-credit', addDemoWalletCredit);
router.post('/pay/:bookingId', authorize('customer'), payForBooking);
router.get('/receipts/:bookingId', getBookingReceipt);

export default router;
