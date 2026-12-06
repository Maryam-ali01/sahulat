import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { AppError } from '../utils/AppError.js';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254
    },
    password: {
      type: String,
      required: true,
      minlength: 12,
      select: false
    },
    role: {
      type: String,
      enum: ['customer', 'provider', 'admin'],
      default: 'customer',
      immutable: true
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 30
    },
    area: {
      type: String,
      trim: true,
      maxlength: 100
    },
    address: {
      type: String,
      trim: true,
      maxlength: 500
    },
    serviceType: {
      type: String,
      trim: true,
      maxlength: 80
    }
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword() {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 12);
  }
});

userSchema.methods.comparePassword = async function comparePassword(candidate) {
  if (!this.password) {
    throw new AppError('Password was not selected for comparison.', 500);
  }
  return bcrypt.compare(candidate, this.password);
};

const User = mongoose.models.User ?? mongoose.model('User', userSchema);

export default User;
