const test = require('node:test');
const assert = require('node:assert');
const http = require('http');
const mongoose = require('mongoose');
const app = require('../app');
const config = require('../config/env');
const User = require('../models/User');
const Show = require('../models/Show');
const Booking = require('../models/Booking');

let server;
let baseUrl;

const makeRequest = (method, endpoint, body = null, headers = {}) => {
  return new Promise((resolve, reject) => {
    const url = new URL(endpoint, baseUrl);
    const reqHeaders = {
      'Content-Type': 'application/json',
      ...headers
    };

    const req = http.request(
      url,
      {
        method,
        headers: reqHeaders
      },
      (res) => {
        let rawData = '';
        res.on('data', (chunk) => {
          rawData += chunk;
        });
        res.on('end', () => {
          let parsed;
          try {
            parsed = JSON.parse(rawData);
          } catch (e) {
            parsed = rawData;
          }
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: parsed
          });
        });
      }
    );

    req.on('error', (err) => {
      reject(err);
    });

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
};

test.before(async () => {
  await mongoose.connect(config.MONGO_URI);
  server = http.createServer(app);
  await new Promise((resolve) => {
    server.listen(0, () => {
      const port = server.address().port;
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await mongoose.connection.close();
});

test('GET /health returns healthy status and uptime', async () => {
  const res = await makeRequest('GET', '/health');
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  assert.strictEqual(res.body.data.status, 'healthy');
  assert.strictEqual(typeof res.body.data.uptime, 'number');
});

test('Authentication flows: register, login, and token verification', async () => {
  const testEmail = `test_${Date.now()}@example.com`;
  const registerRes = await makeRequest('POST', '/api/auth/register', {
    name: 'Test Customer',
    email: testEmail,
    password: 'Password123'
  });
  assert.strictEqual(registerRes.status, 201);
  assert.strictEqual(registerRes.body.success, true);
  assert.ok(registerRes.body.data.token);
  assert.strictEqual(registerRes.body.data.user.email, testEmail);

  const loginRes = await makeRequest('POST', '/api/auth/login', {
    email: testEmail,
    password: 'Password123'
  });
  assert.strictEqual(loginRes.status, 200);
  assert.ok(loginRes.body.data.token);

  const invalidLoginRes = await makeRequest('POST', '/api/auth/login', {
    email: testEmail,
    password: 'WrongPassword'
  });
  assert.strictEqual(invalidLoginRes.status, 401);

  const meRes = await makeRequest('GET', '/api/auth/me', null, {
    Authorization: `Bearer ${loginRes.body.data.token}`
  });
  assert.strictEqual(meRes.status, 200);
  assert.strictEqual(meRes.body.data.user.email, testEmail);
});

test('Shows API: search, filter, and RBAC authorization', async () => {
  const adminLoginRes = await makeRequest('POST', '/api/auth/login', {
    email: 'admin@bookmyshow.dev',
    password: 'Admin@123password'
  });
  assert.strictEqual(adminLoginRes.status, 200);
  const adminToken = adminLoginRes.body.data.token;

  const userLoginRes = await makeRequest('POST', '/api/auth/login', {
    email: 'user@bookmyshow.dev',
    password: 'User@123password'
  });
  assert.strictEqual(userLoginRes.status, 200);
  const userToken = userLoginRes.body.data.token;

  const createShowPayload = {
    title: `Automated Test Concert ${Date.now()}`,
    description: 'A special live concert performance for testing.',
    category: 'concert',
    venue: 'Royal Arena',
    city: 'mumbai',
    showTime: new Date(Date.now() + 100000000).toISOString(),
    totalSeats: 20,
    ticketPrice: 50.0
  };

  const forbiddenCreateRes = await makeRequest(
    'POST',
    '/api/shows',
    createShowPayload,
    {
      Authorization: `Bearer ${userToken}`
    }
  );
  assert.strictEqual(forbiddenCreateRes.status, 403);

  const adminCreateRes = await makeRequest(
    'POST',
    '/api/shows',
    createShowPayload,
    {
      Authorization: `Bearer ${adminToken}`
    }
  );
  assert.strictEqual(adminCreateRes.status, 201);
  const createdShow = adminCreateRes.body.data.show;
  assert.strictEqual(createdShow.availableSeats, 20);

  const listRes = await makeRequest('GET', '/api/shows?category=concert');
  assert.strictEqual(listRes.status, 200);
  assert.ok(Array.isArray(listRes.body.data.shows));

  const singleRes = await makeRequest('GET', `/api/shows/${createdShow._id}`);
  assert.strictEqual(singleRes.status, 200);
  assert.strictEqual(singleRes.body.data.show._id, createdShow._id);
});

test('Atomic seat reservation, double-booking prevention, and cancellation', async () => {
  const adminLoginRes = await makeRequest('POST', '/api/auth/login', {
    email: 'admin@bookmyshow.dev',
    password: 'Admin@123password'
  });
  const adminToken = adminLoginRes.body.data.token;

  const userLoginRes = await makeRequest('POST', '/api/auth/login', {
    email: 'user@bookmyshow.dev',
    password: 'User@123password'
  });
  const userToken = userLoginRes.body.data.token;

  const showRes = await makeRequest(
    'POST',
    '/api/shows',
    {
      title: `Race Condition Test Show ${Date.now()}`,
      description: 'Verifying atomic seat reservation logic.',
      category: 'movie',
      venue: 'Cinema Studio',
      city: 'delhi',
      showTime: new Date(Date.now() + 50000000).toISOString(),
      totalSeats: 10,
      ticketPrice: 20.0
    },
    { Authorization: `Bearer ${adminToken}` }
  );
  const targetShow = showRes.body.data.show;

  const firstBookingRes = await makeRequest(
    'POST',
    '/api/bookings',
    {
      showId: targetShow._id,
      seats: ['A1', 'A2']
    },
    { Authorization: `Bearer ${userToken}` }
  );
  assert.strictEqual(firstBookingRes.status, 201);
  const bookingData = firstBookingRes.body.data.booking;
  assert.strictEqual(bookingData.seats.length, 2);
  assert.strictEqual(bookingData.totalAmount, 40.0);
  assert.strictEqual(bookingData.status, 'confirmed');

  const conflictingBookingRes = await makeRequest(
    'POST',
    '/api/bookings',
    {
      showId: targetShow._id,
      seats: ['A2', 'A3']
    },
    { Authorization: `Bearer ${userToken}` }
  );
  assert.strictEqual(conflictingBookingRes.status, 409);

  const updatedShowRes = await makeRequest('GET', `/api/shows/${targetShow._id}`);
  assert.strictEqual(updatedShowRes.body.data.show.availableSeats, 8);
  assert.ok(updatedShowRes.body.data.show.bookedSeatNumbers.includes('A1'));
  assert.ok(updatedShowRes.body.data.show.bookedSeatNumbers.includes('A2'));

  const myBookingsRes = await makeRequest('GET', '/api/bookings/my', null, {
    Authorization: `Bearer ${userToken}`
  });
  assert.strictEqual(myBookingsRes.status, 200);
  assert.ok(myBookingsRes.body.data.bookings.length >= 1);

  const adminBookingsForbidden = await makeRequest('GET', '/api/bookings', null, {
    Authorization: `Bearer ${userToken}`
  });
  assert.strictEqual(adminBookingsForbidden.status, 403);

  const adminBookingsAllowed = await makeRequest('GET', '/api/bookings', null, {
    Authorization: `Bearer ${adminToken}`
  });
  assert.strictEqual(adminBookingsAllowed.status, 200);

  const cancelRes = await makeRequest(
    'PATCH',
    `/api/bookings/${bookingData._id}/cancel`,
    null,
    { Authorization: `Bearer ${userToken}` }
  );
  assert.strictEqual(cancelRes.status, 200);
  assert.strictEqual(cancelRes.body.data.booking.status, 'cancelled');

  const restoredShowRes = await makeRequest('GET', `/api/shows/${targetShow._id}`);
  assert.strictEqual(restoredShowRes.body.data.show.availableSeats, 10);
  assert.strictEqual(restoredShowRes.body.data.show.bookedSeatNumbers.length, 0);
});
