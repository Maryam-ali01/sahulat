import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },
    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
      index: true
    },
    description: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: ''
    },
    minPrice: {
      type: Number,
      required: true,
      min: 1
    },
    maxPrice: {
      type: Number,
      required: true,
      min: 1
    },
    areas: {
      type: [String],
      required: true,
      validate: (value) => value.length > 0
    },
    active: {
      type: Boolean,
      default: true,
      index: true
    }
  },
  { timestamps: true }
);

serviceSchema.index({ provider: 1, name: 1 }, { unique: true });

const Service = mongoose.models.Service ?? mongoose.model('Service', serviceSchema);

export default Service;
