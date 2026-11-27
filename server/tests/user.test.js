const request = require('supertest');
const mongoose = require('mongoose');
const { app } = require('../index');
const User = require('../models/User');
const { USER_ROLES } = require('../config/constants');

const testMongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/eventsphere_test';

let adminToken = '';
let attendeeToken = '';
let targetUser = null;

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(testMongoURI);
  }

  await User.deleteMany({ email: { $regex: /@usertest\.com$/i } });

  const admin = await User.create({
    name: 'User Management Admin',
    email: 'admin@usertest.com',
    password: 'Password@123',
    role: USER_ROLES.ADMIN
  });
  adminToken = admin.getSignedJwtToken();

  const attendee = await User.create({
    name: 'Regular Attendee',
    email: 'attendee@usertest.com',
    password: 'Password@123',
    role: USER_ROLES.ATTENDEE
  });
  attendeeToken = attendee.getSignedJwtToken();

  targetUser = await User.create({
    name: 'Target Change User',
    email: 'target@usertest.com',
    password: 'Password@123',
    role: USER_ROLES.ATTENDEE
  });
});

afterAll(async () => {
  await User.deleteMany({ email: { $regex: /@usertest\.com$/i } });
  await mongoose.connection.close();
});

describe('User Management API (/api/v1/users)', () => {
  it('GET /api/v1/users - rejects non-admin users with 403 Forbidden', async () => {
    const res = await request(app)
      .get('/api/v1/users')
      .set('Authorization', `Bearer ${attendeeToken}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('GET /api/v1/users - allows admin and returns paginated users', async () => {
    const res = await request(app)
      .get('/api/v1/users')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.pagination).toBeDefined();
  });

  it('PUT /api/v1/users/:id - updates user role to exhibitor', async () => {
    const res = await request(app)
      .put(`/api/v1/users/${targetUser._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ role: USER_ROLES.EXHIBITOR });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.role).toBe(USER_ROLES.EXHIBITOR);

    const check = await User.findById(targetUser._id);
    expect(check.role).toBe(USER_ROLES.EXHIBITOR);
  });

  it('PUT /api/v1/users/:id - toggles user active status', async () => {
    const res = await request(app)
      .put(`/api/v1/users/${targetUser._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isActive: false });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.isActive).toBe(false);
  });
});
