import ProviderProfile from '../models/ProviderProfile.js';
import { AppError } from '../utils/AppError.js';

export async function requireVerifiedProvider(userId) {
  const profile = await ProviderProfile.findOne({
    user: userId,
    verificationStatus: 'verified'
  }).select('_id');
  if (!profile) {
    throw new AppError('A verified provider account is required.', 403);
  }
  return profile;
}
