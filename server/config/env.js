import 'dotenv/config';

const port = Number.parseInt(process.env.PORT ?? '5000', 10);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535.');
}

const clientUrls = (process.env.CLIENT_URLS ?? 'http://localhost:5173')
  .split(',')
  .map((url) => url.trim())
  .filter(Boolean);
const jwtSecret = process.env.JWT_SECRET ?? '';
const adminInviteCode = process.env.ADMIN_INVITE_CODE ?? '';

export const env = Object.freeze({
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port,
  clientUrls,
  mongoUri: process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/sahulat',
  mongoConnectTimeoutMs: Number.parseInt(
    process.env.MONGODB_CONNECT_TIMEOUT_MS ?? '5000',
    10
  ),
  jwtSecret,
  jwtSecretConfigured:
    jwtSecret.length >= 32 && !jwtSecret.startsWith('replace-with-'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '1d',
  adminInviteCode,
  adminInviteCodeConfigured:
    adminInviteCode.length >= 32 && !adminInviteCode.startsWith('replace-with-'),
  seedPassword: process.env.SEED_PASSWORD ?? '',
  cloudinary: Object.freeze({
    cloudName: process.env.CLOUDINARY_CLOUD_NAME ?? '',
    apiKey: process.env.CLOUDINARY_API_KEY ?? '',
    apiSecret: process.env.CLOUDINARY_API_SECRET ?? ''
  })
});
