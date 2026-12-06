import { connectDB } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const connectDatabase = asyncHandler(async (_req, _res, next) => {
  if (process.env.VERCEL === '1') {
    await connectDB();
  }

  next();
});
