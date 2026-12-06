import { timingSafeEqual } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function matchesInviteCode(providedCode, configuredCode) {
  if (typeof providedCode !== 'string' || !configuredCode) {
    return false;
  }

  const provided = Buffer.from(providedCode);
  const configured = Buffer.from(configuredCode);

  return (
    provided.length === configured.length &&
    timingSafeEqual(provided, configured)
  );
}

function validateCredentials({ name, email, password }) {
  if (
    typeof name !== 'string' ||
    name.trim().length < 2 ||
    name.trim().length > 80 ||
    typeof email !== 'string' ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    email.length > 254 ||
    typeof password !== 'string' ||
    password.length < 12 ||
    password.length > 128
  ) {
    throw new AppError(
      'Provide a valid name, email, and password (12-128 characters).',
      400
    );
  }
}

function assertJwtConfigured() {
  if (!env.jwtSecretConfigured) {
    throw new AppError('JWT signing is not configured on this server.', 503);
  }
}

function createToken(user) {
  if (!env.jwtSecret || env.jwtSecret.length < 32) {
    throw new AppError('JWT signing is not configured on this server.', 503);
  }

  return jwt.sign(
    { role: user.role },
    env.jwtSecret,
    { subject: user.id, expiresIn: env.jwtExpiresIn }
  );
}

function userResponse(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    area: user.area,
    address: user.address,
    serviceType: user.serviceType
  };
}

export const register = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    password,
    role = 'customer',
    phone,
    area,
    address,
    serviceType
  } = req.body ?? {};
  validateCredentials({ name, email, password });

  if (!['customer', 'provider'].includes(role)) {
    throw new AppError('Public registration is limited to customer or provider roles.', 400);
  }
  assertJwtConfigured();

  const user = await User.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password,
    role,
    phone,
    area: area ?? address,
    address,
    serviceType
  });

  return res.status(201).json({
    success: true,
    data: { user: userResponse(user), token: createToken(user) }
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    throw new AppError('Email and password are required.', 400);
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() })
    .select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password.', 401);
  }

  return res.status(200).json({
    success: true,
    data: { user: userResponse(user), token: createToken(user) }
  });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  return res.status(200).json({
    success: true,
    data: { user: userResponse(req.user) }
  });
});

export const adminSignup = asyncHandler(async (req, res) => {
  if (!env.adminInviteCodeConfigured) {
    throw new AppError('Admin signup is not configured on this server.', 503);
  }

  if (!matchesInviteCode(req.body?.inviteCode, env.adminInviteCode)) {
    throw new AppError('Invalid admin invite code.', 403);
  }

  const { name, email, password } = req.body ?? {};
  validateCredentials({ name, email, password });
  assertJwtConfigured();

  const user = await User.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password,
    role: 'admin'
  });

  return res.status(201).json({
    success: true,
    data: {
      user: userResponse(user),
      token: createToken(user)
    }
  });
});
