import Booking from '../models/Booking.js';
import ProviderProfile from '../models/ProviderProfile.js';
import Review from '../models/Review.js';
import { createNotification } from '../services/notificationService.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const createReview = asyncHandler(async (req, res) => {
  const { rating, comment = '' } = req.body ?? {};
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new AppError('Rating must be a whole number from 1 to 5.', 400);
  }
  if (typeof comment !== 'string' || comment.length > 1000) {
    throw new AppError('Review comment must be 1000 characters or fewer.', 400);
  }

  const booking = await Booking.findOne({
    _id: req.params.bookingId,
    customer: req.user.id
  });
  if (!booking) throw new AppError('Booking not found or not owned by this customer.', 404);
  if (booking.status !== 'Completed') {
    throw new AppError('Only completed bookings can be reviewed.', 409);
  }

  const review = await Review.create({
    booking: booking.id,
    customer: req.user.id,
    provider: booking.provider,
    rating,
    comment: comment.trim()
  });

  const [aggregate] = await Review.aggregate([
    { $match: { provider: booking.provider } },
    {
      $group: {
        _id: '$provider',
        average: { $avg: '$rating' },
        count: { $sum: 1 }
      }
    }
  ]);
  if (aggregate) {
    await ProviderProfile.findOneAndUpdate(
      { user: booking.provider },
      {
        ratingAverage: Math.round(aggregate.average * 100) / 100,
        reviewCount: aggregate.count
      }
    );
  }

  await createNotification(req.app.get('io'), {
    recipient: booking.provider,
    type: 'provider-review',
    title: 'New customer review',
    message: `You received a ${rating}-star review.`,
    data: { bookingId: booking.id, reviewId: review.id, rating }
  });

  return res.status(201).json({ success: true, data: review });
});

export const listProviderReviews = asyncHandler(async (req, res) => {
  const provider = await ProviderProfile.findOne({
    user: req.params.providerId,
    verificationStatus: 'verified'
  }).select('user ratingAverage reviewCount');
  if (!provider) throw new AppError('Verified provider not found.', 404);

  const reviews = await Review.find({ provider: req.params.providerId })
    .select('rating comment createdAt customer')
    .populate('customer', 'name')
    .sort({ createdAt: -1 })
    .limit(100);

  return res.json({
    success: true,
    data: {
      ratingAverage: provider.ratingAverage,
      reviewCount: provider.reviewCount,
      reviews
    }
  });
});
