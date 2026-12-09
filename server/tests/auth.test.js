const request = require('supertest');
const express = require('express');
const jwt = require('jsonwebtoken');
const app = require('../app');
const { User, sequelize } = require('../models');
const config = require('../config/config');
const authentication = require('../middlewares/authentication');
const authorize = require('../middlewares/authorization');
const errorHandler = require('../middlewares/errorHandler');

let user;
let token;
const password = 'TestPassword123!';
const email = `auth-${require('node:crypto').randomUUID()}@integration.test`;

beforeAll(async () => {
  process.env.JWT_SECRET = 'test-only-secret-for-auth';
  const [[{ database }]] = await sequelize.query('SELECT current_database() AS database');
  expect(database).toBe(config.test.database);
  expect(database).not.toBe(config.development.database);
  user = await User.create({ name: 'Test Auth', email, password, role: 'STUDENT' });
  const response = await request(app).post('/api/v1/auth/login').send({ email, password });
  expect(response.status).toBe(200);
  token = response.body.data.token;
});

afterAll(async () => {
  if (user) await user.destroy();
  await sequelize.close();
});

test('login mengembalikan token dan profil tanpa password', async () => {
  const response = await request(app).post('/api/v1/auth/login').send({ email: email.toUpperCase(), password });
  expect(response.status).toBe(200);
  expect(response.body.data.user).toEqual({ id: user.id, email, role: 'STUDENT' });
  expect(response.body.data).not.toHaveProperty('password');
  expect(jwt.decode(response.body.data.token).exp).toBeGreaterThan(jwt.decode(response.body.data.token).iat);
});

test.each([{ email, password: 'salah' }, { email: `unknown-${require('node:crypto').randomUUID()}@integration.test`, password }])('kredensial salah menghasilkan 401', async input => {
  const response = await request(app).post('/api/v1/auth/login').send(input);
  expect(response.status).toBe(401);
  expect(response.body.message).toBe('Email atau password salah');
});

test.each([{ email: 'salah', password }, { email, password: '' }, {}])('input invalid menghasilkan 400', async input => {
  expect((await request(app).post('/api/v1/auth/login').send(input)).status).toBe(400);
});

test('auth/me mengembalikan data terbaru dari database', async () => {
  await user.update({ role: 'OPERATOR' });
  const response = await request(app).get('/api/v1/auth/me').set('Authorization', 'Bearer ' + token);
  expect(response.status).toBe(200);
  expect(response.body.data.user).toEqual({ id: user.id, email, role: 'OPERATOR' });
});

test.each(['', 'Bearer tidak-valid', 'Basic abc'])('token tidak tersedia atau invalid menghasilkan 401', async header => {
  const response = await request(app).get('/api/v1/auth/me').set('Authorization', header);
  expect(response.status).toBe(401);
});

test('token kedaluwarsa dan algoritma lain ditolak', async () => {
  const expired = jwt.sign({}, process.env.JWT_SECRET, { subject: String(user.id), expiresIn: -1, algorithm: 'HS256' });
  const wrongAlgorithm = jwt.sign({}, process.env.JWT_SECRET, { subject: String(user.id), expiresIn: '1h', algorithm: 'HS384' });
  for (const value of [expired, wrongAlgorithm]) {
    expect((await request(app).get('/api/v1/auth/me').set('Authorization', 'Bearer ' + value)).status).toBe(401);
  }
});

test('user yang tidak ada ditolak', async () => {
  const missing = jwt.sign({}, process.env.JWT_SECRET, { subject: '2147483647', expiresIn: '1h', algorithm: 'HS256' });
  expect((await request(app).get('/api/v1/auth/me').set('Authorization', 'Bearer ' + missing)).status).toBe(401);
});

test('middleware role membedakan akses operator dan admin', async () => {
  const protectedApp = express();
  protectedApp.get('/operator', authentication, authorize('OPERATOR'), (_req, res) => res.sendStatus(204));
  protectedApp.get('/admin', authentication, authorize('ADMIN'), (_req, res) => res.sendStatus(204));
  protectedApp.use(errorHandler);
  expect((await request(protectedApp).get('/operator').set('Authorization', 'Bearer ' + token)).status).toBe(204);
  expect((await request(protectedApp).get('/admin').set('Authorization', 'Bearer ' + token)).status).toBe(403);
});
