const request = require('supertest');
const mongoose = require('mongoose');
const { app } = require('../index');
const User = require('../models/User');

const testMongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/eventsphere_test';

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(testMongoURI);
  }
  // Clear any existing test users
  await User.deleteMany({ email: { $regex: /@testauth\.com$/i } });
});

afterAll(async () => {
  await User.deleteMany({ email: { $regex: /@testauth\.com$/i } });
  await mongoose.connection.close();
});

describe('Authentication API (/api/v1/auth)', () => {
  const testUser = {
    name: 'Test Authenticated User',
    email: 'newuser@testauth.com',
    password: 'Password@123',
    role: 'attendee'
  };

  let validToken = '';

  it('POST /api/v1/auth/register - successfully creates a new user', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send(testUser);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(testUser.email.toLowerCase());
    expect(res.body.token).toBeDefined();
    expect(res.body.data.user.password).toBeUndefined(); // Password must never be exposed
  });

  it('POST /api/v1/auth/login - returns token with valid credentials', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: testUser.email,
        password: testUser.password
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
    validToken = res.body.token;
  });

  it('POST /api/v1/auth/login - returns 401 with invalid credentials', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: testUser.email,
        password: 'WrongPassword999!'
      });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('GET /api/v1/auth/me - returns 401 without auth token', async () => {
    const res = await request(app).get('/api/v1/auth/me');

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('GET /api/v1/auth/me - returns user profile with valid Bearer token', async () => {
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${validToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(testUser.email.toLowerCase());
  });
});
