import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  adminSignup,
  getCurrentUser,
  login,
  register
} from '../controllers/authController.js';
import { authenticate } from '../middleware/authenticate.js';

const router = Router();

const adminSignupLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false
});

const authAttemptLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false
});

router.post('/register', authAttemptLimiter, register);
router.post('/login', authAttemptLimiter, login);
router.post('/admin-signup', adminSignupLimiter, adminSignup);
router.get('/me', authenticate, getCurrentUser);

export default router;
