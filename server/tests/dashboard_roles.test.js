const request = require('supertest');
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
const { app } = require('../index');
const User = require('../models/User');

const testMongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/eventsphere_test';

let adminToken = '';
let organizerToken = '';
let exhibitorToken = '';
let attendeeToken = '';

let testAdminUser = null;
let testOrganizerUser = null;
let testExhibitorUser = null;
let testAttendeeUser = null;

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(testMongoURI);
  }

  // Clear existing role test users
  await User.deleteMany({ email: { $regex: /@roletest\.com$/i } });

  // Create test users for each role
  testAdminUser = await User.create({
    name: 'Admin Test User',
    email: 'admin@roletest.com',
    password: 'Password@123',
    role: 'admin'
  });
  adminToken = testAdminUser.getSignedJwtToken();

  testOrganizerUser = await User.create({
    name: 'Organizer Test User',
    email: 'organizer@roletest.com',
    password: 'Password@123',
    role: 'organizer'
  });
  organizerToken = testOrganizerUser.getSignedJwtToken();

  testExhibitorUser = await User.create({
    name: 'Exhibitor Test User',
    email: 'exhibitor@roletest.com',
    password: 'Password@123',
    role: 'exhibitor',
    company: 'Test Expo Tech Corp'
  });
  exhibitorToken = testExhibitorUser.getSignedJwtToken();

  testAttendeeUser = await User.create({
    name: 'Attendee Test User',
    email: 'attendee@roletest.com',
    password: 'Password@123',
    role: 'attendee'
  });
  attendeeToken = testAttendeeUser.getSignedJwtToken();
});

afterAll(async () => {
  await User.deleteMany({ email: { $regex: /@roletest\.com$/i } });
  await mongoose.connection.close();
});

describe('Role-Based Dashboards & Permissions API', () => {
  describe('GET /api/v1/admin/dashboard', () => {
    it('allows admin access with 200 and returns 8 KPI metrics', async () => {
      const res = await request(app)
        .get('/api/v1/admin/dashboard')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toBeDefined();
      expect(res.body.data.stats).toHaveProperty('totalUsers');
      expect(res.body.data.stats).toHaveProperty('totalOrganizers');
      expect(res.body.data.stats).toHaveProperty('totalExhibitors');
      expect(res.body.data.stats).toHaveProperty('totalAttendees');
      expect(res.body.data.stats).toHaveProperty('totalExpos');
      expect(res.body.data.stats).toHaveProperty('totalRegistrations');
      expect(res.body.data.stats).toHaveProperty('pendingApplications');
      expect(res.body.data.stats).toHaveProperty('availableBooths');
    });

    it('blocks organizer with 403 Forbidden', async () => {
      const res = await request(app)
        .get('/api/v1/admin/dashboard')
        .set('Authorization', `Bearer ${organizerToken}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('blocks attendee with 403 Forbidden', async () => {
      const res = await request(app)
        .get('/api/v1/admin/dashboard')
        .set('Authorization', `Bearer ${attendeeToken}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('blocks unauthenticated user with 401 Unauthorized', async () => {
      const res = await request(app).get('/api/v1/admin/dashboard');
      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/v1/organizer/dashboard', () => {
    it('allows organizer access with 200 and returns organizer stats', async () => {
      const res = await request(app)
        .get('/api/v1/organizer/dashboard')
        .set('Authorization', `Bearer ${organizerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.stats).toHaveProperty('myTotalExpos');
      expect(res.body.data.stats).toHaveProperty('totalExhibitors');
      expect(res.body.data.stats).toHaveProperty('totalAttendees');
      expect(res.body.data.stats).toHaveProperty('pendingApplications');
      expect(res.body.data.stats).toHaveProperty('availableBooths');
      expect(res.body.data.stats).toHaveProperty('upcomingEvents');
    });

    it('blocks exhibitor with 403 Forbidden', async () => {
      const res = await request(app)
        .get('/api/v1/organizer/dashboard')
        .set('Authorization', `Bearer ${exhibitorToken}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('blocks attendee with 403 Forbidden', async () => {
      const res = await request(app)
        .get('/api/v1/organizer/dashboard')
        .set('Authorization', `Bearer ${attendeeToken}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/exhibitor/dashboard', () => {
    it('allows exhibitor access with 200 and returns exhibitor stats', async () => {
      const res = await request(app)
        .get('/api/v1/exhibitor/dashboard')
        .set('Authorization', `Bearer ${exhibitorToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.stats).toHaveProperty('myApplications');
      expect(res.body.data.stats).toHaveProperty('approvedApplications');
      expect(res.body.data.stats).toHaveProperty('pendingApplications');
      expect(res.body.data.stats).toHaveProperty('reservedBooths');
      expect(res.body.data.stats).toHaveProperty('upcomingExpos');
    });
  });

  describe('GET /api/v1/attendee/dashboard', () => {
    it('allows attendee access with 200 and returns attendee stats', async () => {
      const res = await request(app)
        .get('/api/v1/attendee/dashboard')
        .set('Authorization', `Bearer ${attendeeToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.stats).toHaveProperty('myRegisteredExpos');
      expect(res.body.data.stats).toHaveProperty('upcomingEvents');
      expect(res.body.data.stats).toHaveProperty('bookmarkedSessions');
      expect(res.body.data.stats).toHaveProperty('upcomingSessions');
      expect(res.body.data.stats).toHaveProperty('appointmentRequests');
    });
  });
});

describe('User Profile & Avatar Management API (/api/v1/users/me)', () => {
  it('GET /api/v1/users/me returns authenticated user details', async () => {
    const res = await request(app)
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${attendeeToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(testAttendeeUser.email);
    expect(res.body.data.user.role).toBe('attendee');
  });

  it('PUT /api/v1/users/me updates profile fields safely and forbids changing role', async () => {
    const res = await request(app)
      .put('/api/v1/users/me')
      .set('Authorization', `Bearer ${attendeeToken}`)
      .send({
        name: 'Attendee Updated Name',
        phone: '+1 555 987 6543',
        company: 'Global Tech Attendees LLC',
        title: 'Senior Delegate',
        bio: 'Passionate about trade shows and innovation.',
        role: 'admin' // Attempting privilege escalation
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.name).toBe('Attendee Updated Name');
    expect(res.body.data.user.phone).toBe('+1 555 987 6543');
    expect(res.body.data.user.role).toBe('attendee'); // Role must remain unchanged!
  });

  it('POST /api/v1/uploads/avatar allows public avatar upload for registration', async () => {
    // Create a dummy image buffer for testing
    const dummyImage = Buffer.from('GIF89a\x01\x00\x01\x00\x80\x00\x00\xff\xff\xff\x00\x00\x00!\xf9\x04\x01\x00\x00\x00\x00,\x00\x00\x00\x00\x01\x00\x01\x00\x00\x02\x02D\x01\x00;');

    const res = await request(app)
      .post('/api/v1/uploads/avatar')
      .attach('avatar', dummyImage, 'test-avatar.png');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.url).toMatch(/^\/uploads\//);
  });

  it('POST /api/v1/users/me/avatar uploads and sets new avatar', async () => {
    const dummyImage = Buffer.from('GIF89a\x01\x00\x01\x00\x80\x00\x00\xff\xff\xff\x00\x00\x00!\xf9\x04\x01\x00\x00\x00\x00,\x00\x00\x00\x00\x01\x00\x01\x00\x00\x02\x02D\x01\x00;');

    const res = await request(app)
      .post('/api/v1/users/me/avatar')
      .set('Authorization', `Bearer ${attendeeToken}`)
      .attach('avatar', dummyImage, 'profile-headshot.png');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.avatar).toMatch(/^\/uploads\//);
    expect(res.body.data.profileImage.url).toMatch(/^\/uploads\//);
  });

  it('DELETE /api/v1/users/me/avatar removes user avatar', async () => {
    const res = await request(app)
      .delete('/api/v1/users/me/avatar')
      .set('Authorization', `Bearer ${attendeeToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.avatar).toBe('');
    expect(res.body.data.profileImage.url).toBe('');
  });
});
