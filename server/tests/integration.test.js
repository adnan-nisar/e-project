const request = require('supertest');
const mongoose = require('mongoose');
const { app } = require('../index');
const User = require('../models/User');
const Expo = require('../models/Expo');
const Session = require('../models/Session');
const Registration = require('../models/Registration');
const Bookmark = require('../models/Bookmark');
const Feedback = require('../models/Feedback');
const { USER_ROLES, EXPO_STATUS } = require('../config/constants');

const testMongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/eventsphere_test';

describe('EventSphere End-to-End Attendee Integration Flow', () => {
  const attendeeData = {
    name: 'Integration Test Attendee',
    email: 'attendee@integrationtest.com',
    password: 'Password@123',
    role: 'attendee'
  };

  let organizer = null;
  let testExpo = null;
  let testSession = null;
  let attendeeToken = '';
  let attendeeId = '';

  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(testMongoURI);
    }

    // Clean up any leftover test data
    await Promise.all([
      User.deleteMany({ email: { $regex: /@integrationtest\.com$/i } }),
      Expo.deleteMany({ title: 'Integration Test Expo 2026' }),
      Session.deleteMany({ title: 'Integration Test Keynote' })
    ]);

    organizer = await User.create({
      name: 'Integration Test Organizer',
      email: 'organizer@integrationtest.com',
      password: 'Password@123',
      role: USER_ROLES.ORGANIZER
    });

    testExpo = await Expo.create({
      title: 'Integration Test Expo 2026',
      description: 'End-to-end integration test expo',
      category: 'Technology',
      organizer: organizer._id,
      status: EXPO_STATUS.PUBLISHED,
      startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      endDate: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000),
      venue: {
        name: 'Integration Convention Hall',
        address: '123 Test Blvd',
        city: 'San Francisco',
        country: 'USA'
      },
      maxAttendees: 500,
      maxExhibitors: 50
    });

    testSession = await Session.create({
      expo: testExpo._id,
      title: 'Integration Test Keynote',
      description: 'Opening keynote for integration testing',
      speakers: [{ name: 'Dr. Jane Doe', title: 'CTO', company: 'TechCorp' }],
      startTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000 + 3600 * 1000),
      endTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000 + 7200 * 1000),
      location: 'Main Stage',
      capacity: 200
    });
  });

  afterAll(async () => {
    if (attendeeId) {
      await Promise.all([
        Registration.deleteMany({ attendee: attendeeId }),
        Bookmark.deleteMany({ user: attendeeId }),
        Feedback.deleteMany({ user: attendeeId })
      ]);
    }
    await Promise.all([
      User.deleteMany({ email: { $regex: /@integrationtest\.com$/i } }),
      Expo.deleteMany({ title: 'Integration Test Expo 2026' }),
      Session.deleteMany({ title: 'Integration Test Keynote' })
    ]);
    await mongoose.connection.close();
  });

  it('1. Registers a new attendee user', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send(attendeeData);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(attendeeData.email);
    expect(res.body.data.user.role).toBe('attendee');
    expect(res.body.token).toBeDefined();
    attendeeId = res.body.data.user._id || res.body.data.user.id;
  });

  it('2. Logs in as the newly registered attendee', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: attendeeData.email,
        password: attendeeData.password
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
    attendeeToken = res.body.token;
  });

  it('3. Gets list of expos and finds the published expo', async () => {
    const res = await request(app).get('/api/v1/expos');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    const found = res.body.data.find((e) => e._id === String(testExpo._id));
    expect(found).toBeDefined();
  });

  it('4. Registers the attendee for the expo', async () => {
    const res = await request(app)
      .post(`/api/v1/registrations/expo/${testExpo._id}`)
      .set('Authorization', `Bearer ${attendeeToken}`)
      .send({ ticketType: 'free' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(String(res.body.data.expo)).toBe(String(testExpo._id));
  });

  it('5. Gets my registrations and verifies the expo appears', async () => {
    const res = await request(app)
      .get('/api/v1/registrations/my')
      .set('Authorization', `Bearer ${attendeeToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    const match = res.body.data.find(
      (r) => String(r.expo?._id || r.expo) === String(testExpo._id)
    );
    expect(match).toBeDefined();
  });

  it('6. Browses sessions for that expo', async () => {
    const res = await request(app)
      .get(`/api/v1/sessions?expoId=${testExpo._id}`)
      .set('Authorization', `Bearer ${attendeeToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    const foundSession = res.body.data.find((s) => s._id === String(testSession._id));
    expect(foundSession).toBeDefined();
  });

  it('7. Bookmarks a session', async () => {
    const res = await request(app)
      .post(`/api/v1/sessions/${testSession._id}/bookmark`)
      .set('Authorization', `Bearer ${attendeeToken}`);

    expect([200, 201]).toContain(res.status);
    expect(res.body.success).toBe(true);
  });

  it('8. Gets bookmarked sessions and verifies it appears', async () => {
    const res = await request(app)
      .get('/api/v1/sessions/bookmarked')
      .set('Authorization', `Bearer ${attendeeToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    const bookmarked = res.body.data.find(
      (b) => String(b.session?._id || b._id || b.session) === String(testSession._id)
    );
    expect(bookmarked).toBeDefined();
  });

  it('9. Submits feedback for the expo', async () => {
    const res = await request(app)
      .post('/api/v1/feedback')
      .set('Authorization', `Bearer ${attendeeToken}`)
      .send({
        expoId: testExpo._id,
        rating: 5,
        review: 'Great integration test expo!',
        type: 'expo'
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.rating).toBe(5);
  });
});
