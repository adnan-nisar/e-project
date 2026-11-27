const request = require('supertest');
const mongoose = require('mongoose');
const { app } = require('../index');
const User = require('../models/User');
const Expo = require('../models/Expo');
const Booth = require('../models/Booth');
const Session = require('../models/Session');
const BoothVisit = require('../models/BoothVisit');
const SessionCheckIn = require('../models/SessionCheckIn');
const { USER_ROLES, EXPO_STATUS, BOOTH_STATUS } = require('../config/constants');

const testMongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/eventsphere_test';

let attendeeToken = '';
let adminToken = '';
let testExpo = null;
let testBooth = null;
let testSession = null;

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(testMongoURI);
  }

  await User.deleteMany({ email: { $regex: /@traffictest\.com$/i } });
  await Expo.deleteMany({ title: 'Traffic Test Expo' });

  const admin = await User.create({
    name: 'Traffic Admin',
    email: 'admin@traffictest.com',
    password: 'Password@123',
    role: USER_ROLES.ADMIN
  });
  adminToken = admin.getSignedJwtToken();

  const attendee = await User.create({
    name: 'Traffic Attendee',
    email: 'attendee@traffictest.com',
    password: 'Password@123',
    role: USER_ROLES.ATTENDEE
  });
  attendeeToken = attendee.getSignedJwtToken();

  testExpo = await Expo.create({
    title: 'Traffic Test Expo',
    description: 'Testing live attendance telemetry',
    category: 'Technology',
    startDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    venue: {
      name: 'Exhibition Hall B',
      address: '200 Technology Way',
      city: 'Austin',
      country: 'United States'
    },
    organizer: admin._id,
    status: EXPO_STATUS.PUBLISHED
  });

  testBooth = await Booth.create({
    expo: testExpo._id,
    boothNumber: 'TRF-101',
    row: 1,
    col: 1,
    size: 'small',
    price: 1200,
    status: BOOTH_STATUS.OCCUPIED
  });

  testSession = await Session.create({
    expo: testExpo._id,
    title: 'Keynote on Generative Infrastructure',
    description: 'A deep dive into scalable cloud and AI architecture',
    speakers: [{ name: 'Chief Architect', title: 'VP of AI', company: 'Novatech' }],
    startTime: new Date(),
    endTime: new Date(Date.now() + 3600000),
    location: 'Auditorium 1',
    maxAttendees: 250
  });
});

afterAll(async () => {
  await User.deleteMany({ email: { $regex: /@traffictest\.com$/i } });
  if (testExpo) {
    await Expo.deleteMany({ _id: testExpo._id });
    await Booth.deleteMany({ expo: testExpo._id });
    await Session.deleteMany({ expo: testExpo._id });
    await BoothVisit.deleteMany({ expo: testExpo._id });
    await SessionCheckIn.deleteMany({ expo: testExpo._id });
  }
  await mongoose.connection.close();
});

describe('Traffic & Verified Attendance Telemetry API (/api/v1/traffic)', () => {
  it('POST /api/v1/traffic/booth-visit - records verified QR scan visit', async () => {
    const res = await request(app)
      .post('/api/v1/traffic/booth-visit')
      .set('Authorization', `Bearer ${attendeeToken}`)
      .send({
        boothId: testBooth._id,
        expoId: testExpo._id,
        method: 'qr_scan',
        notes: 'Attendee scanned badge at booth entrance'
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.booth.toString()).toBe(testBooth._id.toString());
  });

  it('GET /api/v1/traffic/booth/:boothId - retrieves real-time booth analytics', async () => {
    const res = await request(app)
      .get(`/api/v1/traffic/booth/${testBooth._id}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.totalScans).toBe(1);
    expect(res.body.data.uniqueAttendees).toBe(1);
  });

  it('POST /api/v1/traffic/session-checkin - logs session check-in timestamp', async () => {
    const res = await request(app)
      .post('/api/v1/traffic/session-checkin')
      .set('Authorization', `Bearer ${attendeeToken}`)
      .send({
        sessionId: testSession._id,
        expoId: testExpo._id
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('attended');
  });

  it('GET /api/v1/traffic/session/:sessionId - returns attendance log', async () => {
    const res = await request(app)
      .get(`/api/v1/traffic/session/${testSession._id}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.count).toBe(1);
  });
});
