import {
  deleteAuthenticatedAsset,
  getAuthenticatedAssetUrl,
  uploadBuffer
} from '../services/cloudinaryService.js';
import Availability from '../models/Availability.js';
import ProviderProfile from '../models/ProviderProfile.js';
import SlotReservation from '../models/SlotReservation.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function isValidDate(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }
  const parsed = new Date(`${date}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

function validateSlot(slot) {
  if (!slot || !isValidDate(slot.date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(slot.time ?? '')) {
    throw new AppError('Each availability slot needs a valid date (YYYY-MM-DD) and time (HH:mm).', 400);
  }

  const date = new Date(`${slot.date}T${slot.time}:00.000Z`);
  const maxDate = new Date();
  maxDate.setUTCDate(maxDate.getUTCDate() + 90);
  if (date <= new Date() || date > maxDate) {
    throw new AppError('Availability must be in the next 90 days.', 400);
  }
}

function parseList(value) {
  if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean);
  if (typeof value !== 'string') return [];
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) {
      return parsed.map((item) => String(item).trim()).filter(Boolean);
    }
  } catch {
    return value.split(',').map((item) => item.trim()).filter(Boolean);
  }
  return [];
}

export const applyAsProvider = asyncHandler(async (req, res) => {
  const { businessName, bio = '', yearsExperience, categories, areas } = req.body ?? {};
  const files = req.files ?? [];

  if (
    typeof businessName !== 'string' ||
    businessName.trim().length < 2 ||
    !Number.isFinite(Number(yearsExperience)) ||
    Number(yearsExperience) < 0 ||
    !parseList(categories).length ||
    !parseList(areas).length ||
    !files.length
  ) {
    throw new AppError('Provide a business name, experience, categories, areas, and supporting documents.', 400);
  }

  const existing = await ProviderProfile.findOne({ user: req.user.id });
  if (existing?.verificationStatus === 'verified') {
    throw new AppError('This provider account is already verified.', 409);
  }

  const uploadedAssets = [];
  let documents;
  try {
    documents = [];
    for (const file of files) {
      const uploaded = await uploadBuffer(file.buffer, {
        folder: 'sahulat/provider-documents',
        resourceType: file.mimetype === 'application/pdf' ? 'raw' : 'image',
        authenticated: true
      });
      uploadedAssets.push(uploaded);
      documents.push({
        url: uploaded.secure_url,
        publicId: uploaded.public_id,
        resourceType: uploaded.resource_type,
        originalName: file.originalname
      });
    }
  } catch (error) {
    const cleanupResults = await Promise.allSettled(
      uploadedAssets.map((asset) =>
        deleteAuthenticatedAsset(asset.public_id, asset.resource_type)
      )
    );
    for (const result of cleanupResults) {
      if (result.status === 'rejected') {
        console.error('Cloudinary cleanup failed after provider upload error:', result.reason);
      }
    }
    throw error;
  }

  let profile;
  try {
    profile = await ProviderProfile.findOneAndUpdate(
      { user: req.user.id },
      {
        user: req.user.id,
        businessName: businessName.trim(),
        bio: typeof bio === 'string' ? bio.trim() : '',
        yearsExperience: Number(yearsExperience),
        categories: [...new Set(parseList(categories))],
        areas: [...new Set(parseList(areas))],
        documents,
        verificationStatus: 'pending',
        verificationNote: ''
      },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );
  } catch (error) {
    const cleanupResults = await Promise.allSettled(
      uploadedAssets.map((asset) =>
        deleteAuthenticatedAsset(asset.public_id, asset.resource_type)
      )
    );
    for (const result of cleanupResults) {
      if (result.status === 'rejected') {
        console.error('Cloudinary cleanup failed after application save error:', result.reason);
      }
    }
    throw error;
  }

  if (existing?.documents.length) {
    const cleanupResults = await Promise.allSettled(
      existing.documents.map((document) =>
        deleteAuthenticatedAsset(document.publicId, document.resourceType)
      )
    );
    for (const result of cleanupResults) {
      if (result.status === 'rejected') {
        console.error('Cloudinary cleanup failed after provider resubmission:', result.reason);
      }
    }
  }

  return res.status(201).json({
    success: true,
    data: {
      id: profile.id,
      businessName: profile.businessName,
      verificationStatus: profile.verificationStatus,
      documentCount: profile.documents.length
    }
  });
});

export const getMyProviderProfile = asyncHandler(async (req, res) => {
  const profile = await ProviderProfile.findOne({ user: req.user.id });
  if (!profile) {
    throw new AppError('Submit a provider application first.', 404);
  }

  return res.json({
    success: true,
    data: {
      id: profile.id,
      businessName: profile.businessName,
      bio: profile.bio,
      yearsExperience: profile.yearsExperience,
      categories: profile.categories,
      areas: profile.areas,
      documentCount: profile.documents.length,
      documentNames: profile.documents.map((document) => document.originalName),
      verificationStatus: profile.verificationStatus,
      verificationNote: profile.verificationNote,
      ratingAverage: profile.ratingAverage,
      reviewCount: profile.reviewCount,
      createdAt: profile.createdAt,
      updatedAt: profile.updatedAt
    }
  });
});

export const listVerifiedProviders = asyncHandler(async (req, res) => {
  const filter = { verificationStatus: 'verified' };
  if (req.query.category) filter.categories = req.query.category;
  if (req.query.area) filter.areas = req.query.area;

  const providers = await ProviderProfile.find(filter)
    .select('user businessName bio yearsExperience categories areas ratingAverage reviewCount')
    .populate('user', 'name area');

  return res.json({ success: true, data: providers });
});

export const listProviderApplications = asyncHandler(async (req, res) => {
  const status = req.query.status ?? 'pending';
  if (!['pending', 'verified', 'rejected'].includes(status)) {
    throw new AppError('Invalid verification status filter.', 400);
  }

  const profiles = await ProviderProfile.find({ verificationStatus: status })
    .populate('user', 'name email phone')
    .sort({ createdAt: 1 });

  const data = profiles.map((profile) => ({
    id: profile.id,
    user: profile.user,
    businessName: profile.businessName,
    bio: profile.bio,
    yearsExperience: profile.yearsExperience,
    categories: profile.categories,
    areas: profile.areas,
    verificationStatus: profile.verificationStatus,
    verificationNote: profile.verificationNote,
    documents: profile.documents.map((document) => ({
      originalName: document.originalName,
      url: getAuthenticatedAssetUrl(document.publicId, document.resourceType)
    }))
  }));

  return res.json({ success: true, data });
});

export const updateProviderVerification = asyncHandler(async (req, res) => {
  const { status, note = '' } = req.body ?? {};
  if (!['verified', 'rejected'].includes(status)) {
    throw new AppError('Verification status must be verified or rejected.', 400);
  }
  if (typeof note !== 'string' || note.length > 500) {
    throw new AppError('Verification note must be 500 characters or fewer.', 400);
  }

  const profile = await ProviderProfile.findByIdAndUpdate(
    req.params.id,
    { verificationStatus: status, verificationNote: note.trim() },
    { new: true, runValidators: true }
  );
  if (!profile) throw new AppError('Provider application not found.', 404);

  return res.json({
    success: true,
    data: {
      id: profile.id,
      verificationStatus: profile.verificationStatus,
      verificationNote: profile.verificationNote
    }
  });
});

export const setMyAvailability = asyncHandler(async (req, res) => {
  const slots = req.body?.slots;
  if (!Array.isArray(slots) || slots.length < 1 || slots.length > 100) {
    throw new AppError('Provide between 1 and 100 availability slots.', 400);
  }

  const profile = await ProviderProfile.findOne({
    user: req.user.id,
    verificationStatus: 'verified'
  });
  if (!profile) throw new AppError('Only verified providers can set availability.', 403);

  const uniqueSlots = new Map();
  for (const slot of slots) {
    validateSlot(slot);
    uniqueSlots.set(`${slot.date}|${slot.time}`, slot);
  }

  const operations = [...uniqueSlots.values()].map(({ date, time }) => ({
    updateOne: {
      filter: { provider: req.user.id, date, time },
      update: { $setOnInsert: { provider: req.user.id, date, time } },
      upsert: true
    }
  }));
  await Availability.bulkWrite(operations, { ordered: false });

  return res.status(201).json({
    success: true,
    data: { createdOrExisting: uniqueSlots.size }
  });
});

export const getProviderAvailability = asyncHandler(async (req, res) => {
  const provider = await ProviderProfile.findOne({
    user: req.params.providerId,
    verificationStatus: 'verified'
  }).select('_id');
  if (!provider) throw new AppError('Verified provider not found.', 404);

  const from = req.query.from;
  const to = req.query.to;
  if (!isValidDate(from) || !isValidDate(to) || from > to) {
    throw new AppError('Provide a valid from and to date range.', 400);
  }

  const slots = await Availability.find({
    provider: req.params.providerId,
    date: { $gte: from, $lte: to }
  })
    .sort({ date: 1, time: 1 })
    .lean();
  const reservations = await SlotReservation.find({
    provider: req.params.providerId,
    date: { $gte: from, $lte: to },
    state: 'held'
  }).select('date time');
  const reservedSlots = new Set(reservations.map((slot) => `${slot.date}|${slot.time}`));

  return res.json({
    success: true,
    data: slots.map(({ _id, provider, date, time }) => ({
      id: _id,
      provider,
      date,
      time,
      available: !reservedSlots.has(`${date}|${time}`)
    }))
  });
});

