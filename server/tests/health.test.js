import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../app.js';
import { env } from '../config/env.js';

after(async () => {
  await mongoose.disconnect();
});

test('GET /api/health reports API and database status', async () => {
  const response = await request(app).get('/api/health');

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data.status, 'ok');
  assert.ok(['connected', 'disconnected'].includes(response.body.data.database));
  assert.ok(Number.isInteger(response.body.data.uptimeSeconds));
});

test('unknown API routes return a structured 404 response', async () => {
  const response = await request(app).get('/api/not-a-route');

  assert.equal(response.status, 404);
  assert.equal(response.body.success, false);
  assert.match(response.body.error.message, /Route not found/);
});

test('admin signup rejects an invalid invite code before accessing the database', async () => {
  const response = await request(app)
    .post('/api/auth/admin-signup')
    .send({ inviteCode: 'invalid-invite-code' });

  assert.equal(response.status, 403);
  assert.equal(response.body.success, false);
  assert.equal(response.body.error.message, 'Invalid admin invite code.');
});

test('a configured admin invite code proceeds to signup validation', async () => {
  const response = await request(app)
    .post('/api/auth/admin-signup')
    .send({ inviteCode: env.adminInviteCode });

  assert.equal(response.status, 400);
  assert.match(response.body.error.message, /valid name, email, and password/);
});

test('public registration cannot create an admin account', async () => {
  const response = await request(app)
    .post('/api/auth/register')
    .send({
      name: 'Blocked Admin',
      email: 'blocked-admin@example.test',
      password: 'a-long-enough-demo-password',
      role: 'admin'
    });

  assert.equal(response.status, 400);
  assert.match(response.body.error.message, /limited to customer or provider/);
});

test('protected wallet endpoints reject unauthenticated requests', async () => {
  const response = await request(app).get('/api/wallet');

  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
});
