import { v2 as cloudinary } from 'cloudinary';
import { env } from './env.js';

const credentials = env.cloudinary;
const isConfigured = Boolean(
  credentials.cloudName && credentials.apiKey && credentials.apiSecret
);

if (isConfigured) {
  cloudinary.config({
    cloud_name: credentials.cloudName,
    api_key: credentials.apiKey,
    api_secret: credentials.apiSecret,
    secure: true
  });
}

export function assertCloudinaryConfigured() {
  if (!isConfigured) {
    throw new Error(
      'Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.'
    );
  }
}

export default cloudinary;
