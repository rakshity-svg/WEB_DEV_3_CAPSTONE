# BookMyShow Architecture & Viva Examination Walkthrough

This document breaks down the full architectural decisions, concurrency safety patterns, security implementation, and common viva questions for this full-stack application.

---

## 1. System Architecture Overview

The system follows a decoupled Model-View-Controller (MVC) architecture with an Event-Driven notification layer and a reactive Single Page Application (SPA) frontend.

```
+-------------------------------------------------------------+
|                     React.js Client                         |
|   (Context State, React Router, Socket.IO Client, UI Pages) |
+------------------------------+------------------------------+
                               |  HTTP (REST) & WebSockets
+------------------------------v------------------------------+
|                     Express.js Server                       |
|   Middleware: Auth (JWT/RBAC), Validation, Error Handler    |
|   Controllers: Auth, Show, Booking                          |
+------------------------------+------------------------------+
         |                     |                     |
         v                     v                     v
+-----------------+   +-----------------+   +-----------------+
|   Node.js Bus   |   |   MongoDB via   |   |    Socket.IO    |
|  EventEmitter   |   |    Mongoose     |   |     Rooms &     |
| (Async Tasks)   |   | (Atomic Engine) |   |    Broadcasts   |
+--------+--------+   +-----------------+   +-----------------+
         |
         v
+-----------------+
| Nodemailer Mail |
| Confirmation &  |
|  Cancellation   |
+-----------------+
```

---

## 2. Key Technical Concepts & Design Decisions

### A. Atomic Seat Booking & Concurrency Control
- **The Challenge**: When hundreds of concurrent users simultaneously select and purchase ticket "A1", naive `find()` followed by `save()` creates a race condition known as the "Time of Check to Time of Use" (TOCTOU) bug, leading to double-booking and overselling.
- **The Solution**: Atomic MongoDB query with conditional filters:
```javascript
const show = await Show.findOneAndUpdate(
  {
    _id: showId,
    status: 'upcoming',
    availableSeats: { $gte: seats.length },
    bookedSeatNumbers: { $nin: seats }
  },
  {
    $inc: { availableSeats: -seats.length },
    $push: { bookedSeatNumbers: { $each: seats } }
  },
  { new: true }
);
```
- **Why this works**: MongoDB document-level write locks guarantee that only one write operation succeeds when matching `{ bookedSeatNumbers: { $nin: seats } }`. Any concurrent conflicting request receives `null` and is rejected with HTTP `409 Conflict`.

### B. Decoupled Event-Driven Notifications via `EventEmitter`
- **The Challenge**: Sending transactional emails via SMTP or third-party APIs can take hundreds of milliseconds to multiple seconds. Putting email dispatch in the HTTP request-response loop hurts API response latency.
- **The Solution**: Custom `EventEmitter` bus:
  1. Booking is saved in MongoDB.
  2. Controller dispatches `bookingEvents.emit('booking:created', { booking, show, user })`.
  3. HTTP response `201 Created` returns to user immediately.
  4. Background event listeners handle SMTP email dispatch and trigger Socket.IO notifications asynchronously without blocking the client.

### C. GitHub OAuth 2.0 Integration
- Handshake protocol:
  1. Client navigates to `/api/auth/github` which redirects to `https://github.com/login/oauth/authorize`.
  2. User approves permissions on GitHub.
  3. GitHub redirects back to `/api/auth/github/callback?code=...`.
  4. Backend exchanges `code` with `client_secret` for a GitHub `access_token`.
  5. Backend queries `https://api.github.com/user` and `https://api.github.com/user/emails`.
  6. Backend finds or creates user record in MongoDB, links `githubId`, and signs a JWT.
  7. Backend redirects browser to `${CLIENT_URL}/oauth/callback?token=${jwt}`.
  8. React client parses token and initializes authenticated session.

### D. Role-Based Access Control (RBAC)
- Token payload contains `{ id, role, email }`.
- `protect` middleware verifies JWT authenticity and checks active database user existence.
- `authorizeRoles(...roles)` middleware evaluates if `roles.includes(req.user.role)`:
  - `"user"` can browse shows, reserve seats, view and cancel their own bookings.
  - `"admin"` can create, edit, delete shows, access system metrics, and view all bookings.

---

## 3. High-Yield Viva / Interview Questions & Answers

### Q1: How does this application prevent double-booking when multiple users click "Book" simultaneously?
**Answer**:
The application relies on MongoDB's atomic document-level operations using `Show.findOneAndUpdate`. The query condition enforces that the show is upcoming, has sufficient available seats, and none of the requested seat identifiers already exist in the `bookedSeatNumbers` array via `{ bookedSeatNumbers: { $nin: seats } }`. If two requests compete for the same seat, MongoDB applies write serialization: the first request executes, decrements available seats, and appends the seat number; the second request fails the condition filter, returns `null`, and triggers an HTTP 409 Conflict response.

### Q2: Why use Node.js `EventEmitter` alongside Socket.IO?
**Answer**:
`EventEmitter` is an internal Node.js in-process messaging bus used for decoupling domain business logic from secondary concerns (such as email delivery and real-time broadcasting). Controllers do not need to know how emails are formatted or how sockets broadcast. They simply emit domain events (`booking:created`, `booking:cancelled`). Dedicated listeners pick up these events: one listener sends emails via Nodemailer, while another listener bridges to Socket.IO rooms to update client UI displays.

### Q3: How are passwords stored and compared?
**Answer**:
Passwords are never stored in plaintext. Mongoose pre-save hooks hash passwords using `bcryptjs` with salt generation (`genSalt(10)`). For OAuth-only users (e.g. GitHub users), password is optional. Password fields are defined with `select: false` so user queries do not expose hashes in payloads unless explicitly requested via `.select('+password')`. Password verification uses constant-time comparison via `bcrypt.compare`.

### Q4: Explain the difference between Socket.IO rooms and global broadcasts.
**Answer**:
Global broadcasts (`io.emit`) send messages to every connected socket on the server (e.g. `booking:notification` toasts announcing new ticket sales across the platform). Socket.IO rooms (`io.to('show_123').emit`) restrict updates to clients subscribed to that specific show (e.g. real-time seat availability updates for that venue or live chat messages for attendees of that event).

### Q5: How is authentication handled on the React frontend?
**Answer**:
The frontend uses an `AuthContext` provider that stores JWT tokens in `localStorage`. On application initialization, `AuthContext` calls `/api/auth/me` with the stored token in the `Authorization: Bearer <token>` header to restore user profile data. `ProtectedRoute` components wrap private pages (`/my-bookings`, `/admin`), verifying authentication status and role access before rendering protected views.
