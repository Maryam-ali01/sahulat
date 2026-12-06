import Service from '../models/Service.js';
import ProviderProfile from '../models/ProviderProfile.js';
import { requireVerifiedProvider } from '../services/providerService.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function validateServiceInput(body) {
  const { name, category, minPrice, maxPrice, areas, description = '' } = body;
  const normalizedAreas = Array.isArray(areas)
    ? areas.map((area) => String(area).trim()).filter(Boolean)
    : [];

  if (
    typeof name !== 'string' ||
    name.trim().length < 2 ||
    typeof category !== 'string' ||
    category.trim().length < 2 ||
    !Number.isSafeInteger(Number(minPrice)) ||
    !Number.isSafeInteger(Number(maxPrice)) ||
    Number(minPrice) < 1 ||
    Number(maxPrice) < Number(minPrice) ||
    normalizedAreas.length === 0 ||
    typeof description !== 'string' ||
    description.length > 2000
  ) {
    throw new AppError('Provide a valid service name, category, price range, areas, and description.', 400);
  }

  return {
    name: name.trim(),
    category: category.trim(),
    minPrice: Number(minPrice),
    maxPrice: Number(maxPrice),
    areas: [...new Set(normalizedAreas)],
    description: description.trim()
  };
}

export const listServices = asyncHandler(async (req, res) => {
  const filter = { active: true };
  if (req.query.category) filter.category = req.query.category;
  if (req.query.area) filter.areas = req.query.area;
  if (req.query.provider) filter.provider = req.query.provider;
  const verifiedProviders = await ProviderProfile.find({ verificationStatus: 'verified' })
    .select('user')
    .lean();
  filter.provider = {
    ...(typeof filter.provider === 'string' ? { $eq: filter.provider } : {}),
    $in: verifiedProviders.map((profile) => profile.user)
  };

  const services = await Service.find(filter)
    .populate('provider', 'name area')
    .sort({ category: 1, name: 1 })
    .limit(100);

  const providerIds = services.map((service) => service.provider?._id).filter(Boolean);
  const profiles = await ProviderProfile.find({ user: { $in: providerIds } })
    .select('user ratingAverage reviewCount yearsExperience')
    .lean();
  const profilesByUser = new Map(profiles.map((profile) => [String(profile.user), profile]));

  return res.json({
    success: true,
    data: services.map((service) => {
      const profile = profilesByUser.get(String(service.provider?._id));
      return {
        ...service.toObject(),
        provider: service.provider
          ? {
              ...service.provider.toObject(),
              ratingAverage: profile?.ratingAverage ?? 0,
              reviewCount: profile?.reviewCount ?? 0,
              yearsExperience: profile?.yearsExperience ?? 0
            }
          : null
      };
    })
  });
});

export const getService = asyncHandler(async (req, res) => {
  const service = await Service.findOne({ _id: req.params.id, active: true })
    .populate('provider', 'name area');
  if (!service) throw new AppError('Active service not found.', 404);
  const profile = await ProviderProfile.findOne({ user: service.provider?._id })
    .select('ratingAverage reviewCount yearsExperience')
    .lean();
  if (!profile) throw new AppError('Verified service provider not found.', 404);

  return res.json({
    success: true,
    data: {
      ...service.toObject(),
      provider: service.provider
        ? {
            ...service.provider.toObject(),
            ratingAverage: profile?.ratingAverage ?? 0,
            reviewCount: profile?.reviewCount ?? 0,
            yearsExperience: profile?.yearsExperience ?? 0
          }
        : null
    }
  });
});

export const createService = asyncHandler(async (req, res) => {
  await requireVerifiedProvider(req.user.id);

  const service = await Service.create({
    ...validateServiceInput(req.body ?? {}),
    provider: req.user.id
  });

  return res.status(201).json({ success: true, data: service });
});

export const updateService = asyncHandler(async (req, res) => {
  await requireVerifiedProvider(req.user.id);
  const updates = validateServiceInput(req.body ?? {});
  const service = await Service.findOneAndUpdate(
    { _id: req.params.id, provider: req.user.id },
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!service) throw new AppError('Service not found or not owned by this provider.', 404);

  return res.json({ success: true, data: service });
});

export const setServiceActive = asyncHandler(async (req, res) => {
  await requireVerifiedProvider(req.user.id);
  if (typeof req.body?.active !== 'boolean') {
    throw new AppError('The active field must be true or false.', 400);
  }

  const service = await Service.findOneAndUpdate(
    { _id: req.params.id, provider: req.user.id },
    { active: req.body.active },
    { new: true, runValidators: true }
  );
  if (!service) throw new AppError('Service not found or not owned by this provider.', 404);

  return res.json({ success: true, data: service });
});

export const listAllServices = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.active === 'true') filter.active = true;
  if (req.query.active === 'false') filter.active = false;
  if (req.query.category) filter.category = req.query.category;

  const services = await Service.find(filter)
    .populate('provider', 'name email')
    .sort({ createdAt: -1 })
    .limit(500);
  return res.json({ success: true, data: services });
});

export const adminSetServiceActive = asyncHandler(async (req, res) => {
  if (typeof req.body?.active !== 'boolean') {
    throw new AppError('The active field must be true or false.', 400);
  }
  const service = await Service.findByIdAndUpdate(
    req.params.id,
    { active: req.body.active },
    { new: true, runValidators: true }
  );
  if (!service) throw new AppError('Service not found.', 404);
  return res.json({ success: true, data: service });
});
