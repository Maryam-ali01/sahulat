import mongoose from 'mongoose';

const providerProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true
    },
    businessName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: ''
    },
    yearsExperience: {
      type: Number,
      min: 0,
      max: 80,
      required: true
    },
    categories: {
      type: [String],
      required: true,
      validate: (value) => value.length > 0
    },
    areas: {
      type: [String],
      required: true,
      validate: (value) => value.length > 0
    },
    documents: {
      type: [
        {
          url: { type: String, required: true },
          publicId: { type: String, required: true },
          resourceType: { type: String, required: true },
          originalName: { type: String, required: true }
        }
      ],
      required: true,
      validate: (value) => value.length > 0
    },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
      index: true
    },
    verificationNote: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ''
    },
    ratingAverage: {
      type: Number,
      min: 0,
      max: 5,
      default: 0
    },
    reviewCount: {
      type: Number,
      min: 0,
      default: 0
    }
  },
  { timestamps: true }
);

const ProviderProfile =
  mongoose.models.ProviderProfile ??
  mongoose.model('ProviderProfile', providerProfileSchema);

export default ProviderProfile;
