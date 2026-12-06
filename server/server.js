import { createServer } from 'node:http';
import mongoose from 'mongoose';
import app from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { initializeSocketServer } from './sockets/index.js';

const httpServer = createServer(app);
const io = initializeSocketServer(httpServer);
app.set('io', io);
let stopping = false;
let reconnectTimer;

httpServer.listen(env.port, () => {
  console.info(`Sahulat API listening on http://localhost:${env.port}`);
  connectWithRetry();
});

async function connectWithRetry() {
  try {
    await connectDB();
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    if (!stopping) {
      reconnectTimer = setTimeout(connectWithRetry, 10000);
    }
  }
}

function shutdown(signal) {
  console.info(`${signal} received; shutting down.`);
  stopping = true;
  clearTimeout(reconnectTimer);
  io.close(async () => {
    try {
      await mongoose.disconnect();
    } catch (error) {
      console.error('MongoDB shutdown failed:', error);
      process.exitCode = 1;
    }
  });
}

process.once('SIGINT', () => shutdown('SIGINT'));
process.once('SIGTERM', () => shutdown('SIGTERM'));
