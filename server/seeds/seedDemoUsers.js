import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';
import User from '../models/User.js';
import Wallet from '../models/Wallet.js';

if (env.nodeEnv !== 'development') {
  throw new Error('Demo users can only be seeded when NODE_ENV=development.');
}
if (env.seedPassword.length < 12) {
  throw new Error('Set SEED_PASSWORD to a password of at least 12 characters in .env.');
}
if (!env.adminInviteCodeConfigured) {
  throw new Error('Set a random ADMIN_INVITE_CODE before seeding the local admin account.');
}

const demoAccounts = [
  { name: 'Sahulat Demo Customer', email: 'customer@example.test', role: 'customer' },
  { name: 'Sahulat Demo Provider', email: 'provider@example.test', role: 'provider' },
  { name: 'Sahulat Demo Admin', email: 'admin@example.test', role: 'admin' }
];

try {
  await connectDB();

  for (const account of demoAccounts) {
    let user = await User.findOne({ email: account.email });
    if (!user) {
      user = await User.create({ ...account, password: env.seedPassword });
      console.info(`Created demo ${account.role}: ${account.email}`);
    } else {
      console.info(`Demo ${account.role} already exists: ${account.email}`);
    }

    if (account.role === 'customer') {
      await Wallet.updateOne(
        { user: user.id },
        { $setOnInsert: { user: user.id, balance: 0, transactions: [] } },
        { upsert: true }
      );
    }
  }
} finally {
  await mongoose.disconnect();
}
