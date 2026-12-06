import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { test } from 'node:test';
import { connectDatabase } from '../middleware/connectDatabase.js';

test('database middleware connects on Vercel requests', async (t) => {
  const previousVercel = process.env.VERCEL;
  process.env.VERCEL = '1';
  t.after(() => {
    if (previousVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = previousVercel;
  });

  const connect = t.mock.method(mongoose, 'connect', async () => mongoose);
  const nextCalled = new Promise((resolve, reject) => {
    connectDatabase({}, {}, (error) => {
      if (error) reject(error);
      else resolve();
    });
  });

  await nextCalled;
  assert.equal(connect.mock.callCount(), 1);
});

test('database middleware leaves local server connection lifecycle unchanged', (t) => {
  const previousVercel = process.env.VERCEL;
  delete process.env.VERCEL;
  t.after(() => {
    if (previousVercel !== undefined) process.env.VERCEL = previousVercel;
  });

  const connect = t.mock.method(mongoose, 'connect', async () => mongoose);
  let nextCalled = false;
  connectDatabase({}, {}, (error) => {
    assert.ifError(error);
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(connect.mock.callCount(), 0);
});
