# BookMyShow REST API Documentation

This document specifies the endpoints, request/response structures, authentication schemes, role permissions, and Socket.IO real-time event protocols for the Event & Ticket Booking Application.

---

## Base Configuration

- Base HTTP API URL: `http://localhost:5000/api`
- Health Check URL: `http://localhost:5000/health`
- WebSockets Server URL: `http://localhost:5000`
- Default Content-Type: `application/json`

---

## Authentication & Authorization Header

For protected endpoints, clients must pass the JWT in the HTTP `Authorization` header:

```http
Authorization: Bearer <JWT_TOKEN>
```

---

## Standard Response Envelopes

### Success Envelope

```json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

### Error Envelope

```json
{
  "success": false,
  "message": "Detailed error summary",
  "errors": ["Specific validation error"]
}
```

---

## Role-Based Access Control (RBAC) Matrix

| Endpoint | Method | Role Allowed | Description |
|---|---|---|---|
| `/health` | GET | Public | Health check & uptime |
| `/api/auth/register` | POST | Public | Register a new user |
| `/api/auth/login` | POST | Public | Authenticate with credentials |
| `/api/auth/me` | GET | `user`, `admin` | Get current user profile |
| `/api/auth/github` | GET | Public | Redirect to GitHub OAuth |
| `/api/auth/github/callback` | GET | Public | GitHub OAuth callback |
| `/api/shows` | GET | Public | Browse & filter shows |
| `/api/shows/:id` | GET | Public | Retrieve show details |
| `/api/shows` | POST | `admin` | Create new show |
| `/api/shows/:id` | PUT | `admin` | Update existing show |
| `/api/shows/:id` | DELETE | `admin` | Delete show |
| `/api/bookings` | POST | `user`, `admin` | Atomic seat booking |
| `/api/bookings/my` | GET | `user`, `admin` | View own bookings |
| `/api/bookings` | GET | `admin` | View all system bookings |
| `/api/bookings/:id` | GET | Owner / `admin` | View booking details |
| `/api/bookings/:id/cancel` | PATCH | Owner / `admin` | Cancel booking & release seats |

---

## Endpoints

### 1. Health Check

#### `GET /health`
Returns system status and process uptime.

Response `200 OK`:
```json
{
  "success": true,
  "message": "Service is healthy.",
  "data": {
    "status": "healthy",
    "uptime": 1284,
    "timestamp": "2026-11-23T06:00:00.000Z"
  }
}
```

---

### 2. Authentication Endpoints

#### `POST /api/auth/register`
Creates a new local user account and returns a signed JWT.

Request Body:
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "Password123"
}
```

Response `201 Created`:
```json
{
  "success": true,
  "message": "User registered successfully.",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "67414df8b3a5a76e01234567",
      "name": "Jane Doe",
      "email": "jane@example.com",
      "role": "user",
      "authProvider": "local",
      "avatar": ""
    }
  }
}
```

#### `POST /api/auth/login`
Validates credentials via bcrypt and returns a signed JWT.

Request Body:
```json
{
  "email": "jane@example.com",
  "password": "Password123"
}
```

Response `200 OK`:
```json
{
  "success": true,
  "message": "User logged in successfully.",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "67414df8b3a5a76e01234567",
      "name": "Jane Doe",
      "email": "jane@example.com",
      "role": "user",
      "authProvider": "local",
      "avatar": ""
    }
  }
}
```

#### `GET /api/auth/me`
Retrieves currently authenticated user data from `Authorization: Bearer <token>`.

Response `200 OK`:
```json
{
  "success": true,
  "message": "User profile retrieved.",
  "data": {
    "user": {
      "id": "67414df8b3a5a76e01234567",
      "name": "Jane Doe",
      "email": "jane@example.com",
      "role": "user",
      "authProvider": "local",
      "avatar": "",
      "createdAt": "2026-11-23T06:00:00.000Z"
    }
  }
}
```

#### `GET /api/auth/github`
Redirects browser to GitHub OAuth authorize dialogue.

#### `GET /api/auth/github/callback`
GitHub redirection handler that exchanges code for access token, retrieves user profile & primary email, finds or creates User record, and redirects to frontend with query token.

---

### 3. Shows / Events Endpoints

#### `GET /api/shows`
List shows with optional filtering.

Query Parameters:
- `category` (`movie` | `concert` | `comedy` | `sports`)
- `city` (string)
- `search` (keyword in title, description, venue, or city)
- `date` (ISO date string `YYYY-MM-DD`)

Response `200 OK`:
```json
{
  "success": true,
  "message": "Shows retrieved successfully.",
  "data": {
    "count": 1,
    "shows": [
      {
        "_id": "67414df8b3a5a76e09876543",
        "title": "Interstellar: The IMAX Experience",
        "description": "A team of explorers travel through a wormhole in space.",
        "category": "movie",
        "venue": "PVR IMAX Dome",
        "city": "mumbai",
        "showTime": "2026-11-24T12:00:00.000Z",
        "totalSeats": 40,
        "availableSeats": 37,
        "bookedSeatNumbers": ["A1", "A2", "A3"],
        "ticketPrice": 18.5,
        "status": "upcoming",
        "posterUrl": "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa"
      }
    ]
  }
}
```

#### `GET /api/shows/:id`
Retrieves show by MongoDB ObjectID.

Response `200 OK`:
```json
{
  "success": true,
  "message": "Show details retrieved.",
  "data": {
    "show": {
      "_id": "67414df8b3a5a76e09876543",
      "title": "Interstellar: The IMAX Experience",
      "description": "A team of explorers travel through a wormhole in space.",
      "category": "movie",
      "venue": "PVR IMAX Dome",
      "city": "mumbai",
      "showTime": "2026-11-24T12:00:00.000Z",
      "totalSeats": 40,
      "availableSeats": 37,
      "bookedSeatNumbers": ["A1", "A2", "A3"],
      "ticketPrice": 18.5,
      "status": "upcoming",
      "createdBy": {
        "_id": "67414df8b3a5a76e01234567",
        "name": "System Administrator",
        "email": "admin@bookmyshow.dev"
      }
    }
  }
}
```

#### `POST /api/shows` (Admin Only)
Creates a new event.

Request Body:
```json
{
  "title": "Dua Lipa: Radical Optimism Tour",
  "description": "International pop phenomenon live in concert.",
  "category": "concert",
  "venue": "DY Patil Stadium",
  "city": "mumbai",
  "showTime": "2026-12-10T19:30:00.000Z",
  "totalSeats": 50,
  "ticketPrice": 85.0,
  "posterUrl": "https://images.unsplash.com/photo-1470225620780-dba8ba36b745"
}
```

Response `201 Created`:
```json
{
  "success": true,
  "message": "Show created successfully.",
  "data": {
    "show": {
      "_id": "67414df8b3a5a76e09876544",
      "title": "Dua Lipa: Radical Optimism Tour",
      "totalSeats": 50,
      "availableSeats": 50,
      "bookedSeatNumbers": [],
      "status": "upcoming"
    }
  }
}
```

#### `PUT /api/shows/:id` (Admin Only)
Modifies show parameters.

#### `DELETE /api/shows/:id` (Admin Only)
Deletes show when there are no active confirmed bookings.

---

### 4. Bookings Endpoints

#### `POST /api/bookings`
Atomically books requested seats, preventing double-booking and overselling.

Request Body:
```json
{
  "showId": "67414df8b3a5a76e09876543",
  "seats": ["B1", "B2"]
}
```

Response `201 Created`:
```json
{
  "success": true,
  "message": "Booking created successfully.",
  "data": {
    "booking": {
      "_id": "67414df8b3a5a76e05555555",
      "user": "67414df8b3a5a76e01234567",
      "show": {
        "_id": "67414df8b3a5a76e09876543",
        "title": "Interstellar: The IMAX Experience",
        "ticketPrice": 18.5
      },
      "seats": ["B1", "B2"],
      "totalAmount": 37.0,
      "status": "confirmed",
      "bookingReference": "BMS-M4X2Y1-9F3A1C",
      "emailSent": true,
      "createdAt": "2026-11-23T06:05:00.000Z"
    }
  }
}
```

Error Response `409 Conflict` (Seat Already Taken):
```json
{
  "success": false,
  "message": "The following seat(s) have already been booked: B1."
}
```

#### `GET /api/bookings/my`
Retrieves authenticated user's bookings.

Response `200 OK`:
```json
{
  "success": true,
  "message": "User bookings retrieved.",
  "data": {
    "count": 1,
    "bookings": [
      {
        "_id": "67414df8b3a5a76e05555555",
        "bookingReference": "BMS-M4X2Y1-9F3A1C",
        "seats": ["B1", "B2"],
        "totalAmount": 37.0,
        "status": "confirmed",
        "show": {
          "title": "Interstellar: The IMAX Experience",
          "venue": "PVR IMAX Dome",
          "city": "mumbai",
          "showTime": "2026-11-24T12:00:00.000Z"
        }
      }
    ]
  }
}
```

#### `GET /api/bookings` (Admin Only)
Retrieves all bookings across the entire system.

#### `PATCH /api/bookings/:id/cancel`
Cancels booking, releases seats atomically to the show, and triggers cancellation email.

Response `200 OK`:
```json
{
  "success": true,
  "message": "Booking cancelled successfully.",
  "data": {
    "booking": {
      "_id": "67414df8b3a5a76e05555555",
      "status": "cancelled"
    }
  }
}
```

---

## Real-Time Socket.IO Specification

### Client to Server Events

- `show:join`: `{ showId: string }`
  Joins room `show_${showId}` to receive seat updates.

- `show:leave`: `{ showId: string }`
  Leaves room `show_${showId}`.

- `chat:join`: `{ showId: string, userName: string }`
  Joins room `chat_${showId}`.

- `chat:leave`: `{ showId: string, userName: string }`
  Leaves room `chat_${showId}`.

- `chat:message`: `{ showId: string, userName: string, userAvatar: string, text: string }`
  Dispatches message to all peers inside `chat_${showId}`.

### Server to Client Events

- `seat:update`: `{ showId: string, availableSeats: number, bookedSeatNumbers: string[] }`
  Dispatched in room `show_${showId}` when seats are reserved or cancelled.

- `booking:notification`: `{ type: string, message: string, showId: string, timestamp: Date }`
  Broadcast globally to all connected clients for real-time live booking feeds.

- `show:updated`: `{ showId: string, show: object, deleted: boolean, timestamp: Date }`
  Broadcast globally when an event is created, edited, or deleted.

- `chat:message`: `{ id: string, showId: string, userName: string, text: string, timestamp: Date }`
  Dispatched in `chat_${showId}`.

- `chat:system`: `{ showId: string, text: string, timestamp: Date }`
  Dispatched when attendees join or leave.
