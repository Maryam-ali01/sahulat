import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const authenticate = asyncHandler(async (req, res, next) => {
  const authorization = req.get('authorization');
  const token = authorization?.startsWith('Bearer ')
    ? authorization.slice(7).trim()
    : req.cookies?.token;

  if (!token) {
    throw new AppError('Authentication is required.', 401);
  }
  if (!env.jwtSecretConfigured) {
    throw new AppError('JWT authentication is not configured.', 503);
  }

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new AppError('Invalid or expired authentication token.', 401);
  }

  if (!payload || typeof payload !== 'object' || typeof payload.sub !== 'string') {
    throw new AppError('Invalid authentication token.', 401);
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    throw new AppError('The account for this token no longer exists.', 401);
  }

  req.user = user;
  return next();
});

export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError('You are not allowed to perform this action.', 403));
    }
    return next();
  };
}
