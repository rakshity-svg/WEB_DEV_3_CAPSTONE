# BookMyShow — Event & Ticket Booking Full-Stack Application

A modular, production-ready full-stack **"Book My Show"–style Event & Ticket Booking Application** built with **Node.js**, **Express.js**, **MongoDB with Mongoose**, **React.js (Vite)**, **JWT + bcrypt**, **GitHub OAuth 2.0**, **Role-Based Access Control (RBAC)**, **Nodemailer**, and **Node.js `EventEmitter` + Socket.IO** for real-time updates.

---

## Key Features

1. **Clean MVC Backend Architecture**
   - Clean separation into `server/config/`, `server/models/`, `server/controllers/`, `server/routes/`, `server/middleware/`, `server/events/`, `server/services/`, and `server/sockets/`.
   - Centralized error handling, input validation, and JSON response normalization.
   - Zero comments throughout the entire codebase for clean, self-documenting code.

2. **MongoDB Database Models**
   - **User**: Name, unique indexed email, bcrypt hashed password (optional for OAuth), role (`user` vs `admin`), auth provider (`local` vs `github`), GitHub ID, avatar, timestamps.
   - **Show / Event**: Title, description, category (`movie`, `concert`, `comedy`, `sports`), venue, city, show time, total seats, available seats, booked seat numbers array, ticket price, status, creator reference, poster URL.
   - **Booking**: User reference, show reference, seat numbers array, total amount, status (`confirmed` vs `cancelled`), unique reference code (`BMS-...`), email dispatch flag, timestamps.

3. **Authentication & Authorization (RBAC)**
   - Local registration & login with bcrypt password hashing and signed JWT issuance.
   - GitHub OAuth 2.0 handshake with automatic profile synchronization and JWT session issue.
   - Protected routes using Bearer token verification and role enforcement (`authorizeRoles('admin')`).

4. **Atomic Seat Booking & Double-Booking Prevention**
   - High-concurrency seat reservation utilizing MongoDB atomic operators (`findOneAndUpdate` with `{ bookedSeatNumbers: { $nin: seats } }`).
   - Prevents overselling and race conditions under simultaneous booking requests.
   - Instant ticket cancellation with atomic seat release.

5. **Event-Driven Architecture & Real-Time Updates**
   - Custom `EventEmitter` bus decouples secondary notifications from request lifecycle.
   - Real-time Socket.IO bridging for live seat layout updates and global booking activity feeds.
   - Per-event real-time chat rooms for attendees.
   - Automated transactional email confirmations and cancellations with Nodemailer.

6. **Modern React.js Frontend**
   - Built with React 18, Vite, and React Router 6.
   - Interactive visual seat selection matrix with real-time status badges.
   - Filterable catalog by category, city, date, and keyword search.
   - Role-guarded Admin Dashboard for event creation, editing, deletion, and booking audits.
   - User booking history management with one-click cancellation.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Backend Runtime** | Node.js (v20+ / v24) |
| **Web Framework** | Express.js 4 |
| **Database** | MongoDB with Mongoose 8 |
| **Authentication** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, GitHub OAuth 2.0 |
| **Real-Time** | Node.js `EventEmitter`, Socket.IO 4 |
| **Email Service** | Nodemailer (with graceful fallback logging) |
| **Frontend** | React.js 18, Vite, React Router 6, Lucide Icons |
| **Styling** | Modern CSS Design System (Custom properties, dark theme, responsive) |

---

## Directory Structure

```
WEB_DEV_CAPSTONE/
├── .env.example
├── .gitignore
├── package.json
├── README.md
├── docs/
│   ├── API.md
│   └── VIVA_WALKTHROUGH.md
├── server/
│   ├── app.js
│   ├── server.js
│   ├── package.json
│   ├── config/
│   │   ├── db.js
│   │   └── env.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── bookingController.js
│   │   └── showController.js
│   ├── events/
│   │   ├── bookingEvents.js
│   │   └── eventBus.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   └── validateMiddleware.js
│   ├── models/
│   │   ├── Booking.js
│   │   ├── Show.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── bookingRoutes.js
│   │   ├── healthRoutes.js
│   │   ├── index.js
│   │   └── showRoutes.js
│   ├── scripts/
│   │   └── seed.js
│   ├── services/
│   │   ├── emailService.js
│   │   └── oauthService.js
│   ├── sockets/
│   │   └── socketManager.js
│   ├── test/
│   │   └── api.test.js
│   └── utils/
│       ├── bookingReference.js
│       ├── jwt.js
│       └── responseHandler.js
└── client/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── api/
        │   ├── authApi.js
        │   ├── bookingsApi.js
        │   ├── client.js
        │   └── showsApi.js
        ├── components/
        │   ├── BookingModal.jsx
        │   ├── EventChat.jsx
        │   ├── Footer.jsx
        │   ├── Navbar.jsx
        │   ├── NotificationToast.jsx
        │   ├── ProtectedRoute.jsx
        │   ├── SeatGrid.jsx
        │   ├── ShowCard.jsx
        │   └── ShowFilters.jsx
        ├── context/
        │   ├── AuthContext.jsx
        │   └── SocketContext.jsx
        ├── pages/
        │   ├── AdminDashboardPage.jsx
        │   ├── HomePage.jsx
        │   ├── LoginPage.jsx
        │   ├── MyBookingsPage.jsx
        │   ├── NotFoundPage.jsx
        │   ├── OAuthCallbackPage.jsx
        │   ├── RegisterPage.jsx
        │   └── ShowDetailsPage.jsx
        └── sockets/
            └── socket.js
```

---

## Environment Variables

Copy `.env.example` to `.env` in the root directory:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/bookmyshow
JWT_SECRET=supersecretjwtkeybookmyshow12345
JWT_EXPIRES_IN=7d
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
GITHUB_CALLBACK_URL=http://localhost:5000/api/auth/github/callback
EMAIL_HOST=smtp.ethereal.email
EMAIL_PORT=587
EMAIL_USER=
EMAIL_PASS=
SENDGRID_API_KEY=
CLIENT_URL=http://localhost:5173
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

---

## Installation & Setup

### 1. Install Dependencies
Run from the root directory to install dependencies for root, server, and client:

```bash
npm install
cd server && npm install
cd ../client && npm install
cd ..
```

### 2. Seed Database
Seed default users and sample events across all categories:

```bash
npm run seed
```

Default Seed Accounts:
- **Admin**: `admin@bookmyshow.dev` | Password: `Admin@123password`
- **Standard User**: `user@bookmyshow.dev` | Password: `User@123password`

### 3. Run Automated Tests
Execute the native Node.js test suite covering authentication, RBAC, atomic booking, and concurrency double-booking prevention:

```bash
npm test
```

### 4. Start Application in Development Mode
Run both backend Express server and Vite React frontend concurrently:

```bash
npm run dev
```

- React Client: `http://localhost:5173`
- Express API: `http://localhost:5000`
- Health Check: `http://localhost:5000/health`

---

## Cloud Deployment Guide

### Option 1: Single Full-Stack Service on Render (Using `render.yaml`)

1. **MongoDB Atlas**:
   - Create a free M0 cluster on MongoDB Atlas.
   - Create a database user and allow network access from `0.0.0.0/0`.
   - Copy connection string: `mongodb+srv://<username>:<password>@cluster.mongodb.net/bookmyshow?retryWrites=true&w=majority`.

2. **Render Web Service**:
   - Connect your GitHub repository using the included `render.yaml` (or set Build Command to `npm run build` and Start Command to `npm start`).
   - Set `MONGO_URI` (and optionally `CLIENT_URL` to your Render URL).
   - On first boot, the server automatically seeds the empty database with sample shows and demo accounts and serves the built React app from `client/dist`.

### Option 2: Split Deployment (Render Backend + Vercel Frontend)

1. **Backend Web Service (Render)**:
   - Root Directory: `server`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Environment Variables: `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL=https://your-app.vercel.app`, `NODE_ENV=production`.

2. **Frontend Static Site (Vercel)**:
   - Root Directory: `client`
   - Build Command: `npm install && npm run build`
   - Output Directory: `dist`
   - Environment Variables: `VITE_API_URL=https://your-backend.onrender.com/api`, `VITE_SOCKET_URL=https://your-backend.onrender.com`.

---

## Documentation Links

- [REST API Specification](file:///Users/rakshityadav/Desktop/WEB_DEV_CAPSTONE/docs/API.md)
- [Architecture & Viva Walkthrough](file:///Users/rakshityadav/Desktop/WEB_DEV_CAPSTONE/docs/VIVA_WALKTHROUGH.md)
