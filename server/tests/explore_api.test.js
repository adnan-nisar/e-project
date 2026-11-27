const request = require('supertest');
const mongoose = require('mongoose');
const { app } = require('../index');
const Expo = require('../models/Expo');
const User = require('../models/User');

const testMongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/eventsphere_test';

let attendeeUser = null;
let attendeeToken = '';
let testExpo = null;

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(testMongoURI);
  }

  // Create test attendee user
  await User.deleteMany({ email: 'exploretester@test.com' });
  attendeeUser = await User.create({
    name: 'Explore Tester Attendee',
    email: 'exploretester@test.com',
    password: 'Password@123',
    role: 'attendee'
  });
  attendeeToken = attendeeUser.getSignedJwtToken();

  // Ensure at least one test expo exists
  testExpo = await Expo.findOne();
  if (!testExpo) {
    testExpo = await Expo.create({
      title: 'Jest Test Innovation Expo',
      slug: 'jest-test-innovation-expo',
      description: 'A test expo created for jest tests.',
      category: 'Technology',
      startDate: new Date(),
      endDate: new Date(Date.now() + 86400000),
      venue: {
        name: 'Test Expo Center',
        address: '123 Test St',
        city: 'Karachi',
        country: 'Pakistan'
      },
      organizer: attendeeUser._id,
      status: 'published'
    });
  }
});

afterAll(async () => {
  await User.deleteMany({ email: 'exploretester@test.com' });
  await mongoose.connection.close();
});

describe('Explore Expos & Discovery API', () => {
  it('GET /api/v1/expos returns 200 with pagination and expo list', async () => {
    const res = await request(app).get('/api/v1/expos');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.pagination).toBeDefined();
    expect(res.body.pagination.totalRecords).toBeGreaterThan(0);
  });

  it('GET /api/v1/expos/categories returns distinct category array', async () => {
    const res = await request(app).get('/api/v1/expos/categories');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  it('GET /api/v1/expos/featured returns featured exhibitions', async () => {
    const res = await request(app).get('/api/v1/expos/featured');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('GET /api/v1/expos?search=Karachi returns matching results', async () => {
    const res = await request(app).get('/api/v1/expos?search=Karachi');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('GET /api/v1/expos?category=Technology filters by technology category', async () => {
    const res = await request(app).get('/api/v1/expos?category=Technology');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    res.body.data.forEach((e) => {
      expect(e.category.toLowerCase()).toBe('technology');
    });
  });

  it('GET /api/v1/expos/:identifier loads single expo by ID or Slug', async () => {
    const res = await request(app).get(`/api/v1/expos/${testExpo.slug || testExpo._id}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.title).toBe(testExpo.title);
    expect(res.body.data.venue).toBeDefined();
  });

  it('POST /api/v1/registrations/expo/:expoId allows authenticated attendee to register', async () => {
    const res = await request(app)
      .post(`/api/v1/registrations/expo/${testExpo._id}`)
      .set('Authorization', `Bearer ${attendeeToken}`)
      .send({ ticketType: 'free' });

    // 200, 201 or 400 (if already registered in repeat test runs)
    expect([200, 201, 400]).toContain(res.status);
    expect(res.body).toBeDefined();
  });
});
