const request = require('supertest');
const mongoose = require('mongoose');
const { app } = require('../index');
const User = require('../models/User');
const ConsentRecord = require('../models/ConsentRecord');
const { USER_ROLES } = require('../config/constants');

const testMongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/eventsphere_test';

let userToken = '';
let testUser = null;

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(testMongoURI);
  }

  await User.deleteMany({ email: { $regex: /@privacytest\.com$/i } });

  testUser = await User.create({
    name: 'Privacy Rights User',
    email: 'user@privacytest.com',
    password: 'Password@123',
    role: USER_ROLES.ATTENDEE
  });
  userToken = testUser.getSignedJwtToken();
});

afterAll(async () => {
  await User.deleteMany({ email: { $regex: /@privacytest\.com$/i } });
  if (testUser) {
    await ConsentRecord.deleteMany({ user: testUser._id });
  }
  await mongoose.connection.close();
});

describe('Privacy & GDPR API (/api/v1/privacy)', () => {
  it('POST /api/v1/privacy/consent - updates and persists user consent preferences', async () => {
    const res = await request(app)
      .post('/api/v1/privacy/consent')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        consents: [
          { consentType: 'analytics_cookies', granted: true },
          { consentType: 'marketing_email', granted: false }
        ]
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBe(2);
  });

  it('GET /api/v1/privacy/consent - retrieves current recorded consents', async () => {
    const res = await request(app)
      .get('/api/v1/privacy/consent')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);
  });

  it('GET /api/v1/privacy/export - provides machine-readable personal data archive', async () => {
    const res = await request(app)
      .get('/api/v1/privacy/export')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.header['content-type']).toMatch(/application\/json/);
    expect(res.body.exportTimestamp).toBeDefined();
    expect(res.body.profile).toBeDefined();
    expect(res.body.profile.email).toBe(testUser.email.toLowerCase());
  });

  it('POST /api/v1/privacy/delete-request - requires explicit confirm flag', async () => {
    const res = await request(app)
      .post('/api/v1/privacy/delete-request')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ confirm: false });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/v1/privacy/delete-request - successfully anonymizes and wipes user on confirm', async () => {
    const res = await request(app)
      .post('/api/v1/privacy/delete-request')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ confirm: true, reason: 'Testing GDPR erasure API' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    const anonymized = await User.findById(testUser._id);
    expect(anonymized.name).toBe('Deleted User');
    expect(anonymized.isActive).toBe(false);
  });
});
