const request = require('supertest');
const mongoose = require('mongoose');
const { app } = require('../index');
const User = require('../models/User');
const Expo = require('../models/Expo');
const Booth = require('../models/Booth');
const Exhibitor = require('../models/Exhibitor');
const { USER_ROLES, BOOTH_STATUS, EXPO_STATUS } = require('../config/constants');

const testMongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/eventsphere_test';

let adminToken = '';
let testExpo = null;
let testBooth = null;
let exhibitor1 = null;
let exhibitor2 = null;

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(testMongoURI);
  }

  // Clear previous test records
  await Promise.all([
    User.deleteMany({ email: { $regex: /@boothtest\.com$/i } }),
    Expo.deleteMany({ title: 'Booth Test Expo' }),
    Booth.deleteMany({ boothNumber: 'TEST-A01' })
  ]);

  // Create Admin
  const admin = await User.create({
    name: 'Booth Test Admin',
    email: 'admin@boothtest.com',
    password: 'Password@123',
    role: USER_ROLES.ADMIN
  });
  adminToken = admin.getSignedJwtToken();

  // Create Exhibitor 1
  const exUser1 = await User.create({
    name: 'Exhibitor User One',
    email: 'ex1@boothtest.com',
    password: 'Password@123',
    role: USER_ROLES.EXHIBITOR
  });
  exhibitor1 = await Exhibitor.create({
    user: exUser1._id,
    companyName: 'Company Alpha',
    description: 'Alpha description',
    industry: 'Technology'
  });

  // Create Exhibitor 2
  const exUser2 = await User.create({
    name: 'Exhibitor User Two',
    email: 'ex2@boothtest.com',
    password: 'Password@123',
    role: USER_ROLES.EXHIBITOR
  });
  exhibitor2 = await Exhibitor.create({
    user: exUser2._id,
    companyName: 'Company Beta',
    description: 'Beta description',
    industry: 'Technology'
  });

  // Create Expo
  testExpo = await Expo.create({
    title: 'Booth Test Expo',
    description: 'Testing booth conflict detection',
    category: 'Technology',
    startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    venue: {
      name: 'Convention Center',
      address: '100 Main St',
      city: 'San Francisco',
      country: 'United States'
    },
    organizer: admin._id,
    status: EXPO_STATUS.PUBLISHED
  });

  // Create Booth
  testBooth = await Booth.create({
    expo: testExpo._id,
    boothNumber: 'TEST-A01',
    row: 1,
    col: 1,
    size: 'medium',
    price: 1500,
    status: BOOTH_STATUS.AVAILABLE
  });
});

afterAll(async () => {
  await Promise.all([
    User.deleteMany({ email: { $regex: /@boothtest\.com$/i } }),
    Expo.deleteMany({ title: 'Booth Test Expo' }),
    Booth.deleteMany({ boothNumber: 'TEST-A01' }),
    Exhibitor.deleteMany({ _id: { $in: [exhibitor1?._id, exhibitor2?._id].filter(Boolean) } })
  ]);
  await mongoose.connection.close();
});

describe('Booth Assignment & Conflict Prevention (/api/v1/booths)', () => {
  it('assigns an available booth to Exhibitor 1 and marks status as occupied', async () => {
    const res = await request(app)
      .post(`/api/v1/booths/${testBooth._id}/assign`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ exhibitorId: exhibitor1._id });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe(BOOTH_STATUS.OCCUPIED);
    expect(res.body.data.assignedExhibitor.toString()).toBe(exhibitor1._id.toString());

    // Verify in database
    const updatedBooth = await Booth.findById(testBooth._id);
    expect(updatedBooth.status).toBe(BOOTH_STATUS.OCCUPIED);
    expect(updatedBooth.assignedTo.toString()).toBe(exhibitor1.user.toString());
  });

  it('rejects assignment of the same booth to Exhibitor 2 with 409 Conflict', async () => {
    const res = await request(app)
      .post(`/api/v1/booths/${testBooth._id}/assign`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ exhibitorId: exhibitor2._id });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/conflict/i);
  });

  it('releases booth successfully and allows reassignment', async () => {
    // Release
    const releaseRes = await request(app)
      .post(`/api/v1/booths/${testBooth._id}/release`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(releaseRes.status).toBe(200);
    expect(releaseRes.body.success).toBe(true);
    expect(releaseRes.body.data.status).toBe(BOOTH_STATUS.AVAILABLE);

    // Reassign to Exhibitor 2 now succeeds
    const reassignRes = await request(app)
      .post(`/api/v1/booths/${testBooth._id}/assign`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ exhibitorId: exhibitor2._id });

    expect(reassignRes.status).toBe(200);
    expect(reassignRes.body.success).toBe(true);
    expect(reassignRes.body.data.assignedExhibitor.toString()).toBe(exhibitor2._id.toString());
  });
});
