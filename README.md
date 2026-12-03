# EventHive API

A modular RESTful backend for community event management, ticket reservations with seat inventory tracking, and role-based access control.


## Tech Stack

- **Runtime & Framework:** Node.js, Express 5, TypeScript (strict mode)
- **Database:** PostgreSQL (pg with parameterized raw SQL)
- **Authentication & Security:** JSON Web Tokens, bcryptjs

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

Create a `.env` file in the root directory (example):

```env
PORT=3000
DATABASE_URL_POOLED=postgresql://user:password@host/dbname
JWT_SECRET=your_jwt_secret
```

### 3. Run the Server

```bash
npm run dev
```

The `users`, `events`, and `bookings` tables are automatically initialized on startup.

## Authentication

Protected endpoints require a JWT in the `Authorization` header:

```http
Authorization: <JWT_TOKEN>
```

- `attendee` — Register, login, browse/search events, book tickets, view/cancel own bookings.
- `organizer` — All attendee permissions (except booking their own events), plus create, update, and delete their own events.

## API Endpoints

Base URL: `/api/v1`

### Auth (`/api/v1/auth`)

| Method | Endpoint | Access | Request Body / Query | Success Status |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/auth/signup` | Public | `{ name, email, password, role? }` | `201` |
| `POST` | `/auth/login` | Public | `{ email, password }` | `200` |

### Events (`/api/v1/events`)

| Method | Endpoint | Access | Request Body / Query | Success Status |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/events` | Organizer | `{ title, description, category, date, location, total_seats, price }` | `201` |
| `GET` | `/events` | Public |  | `200` |
| `GET` | `/events/:id` | Public | — | `200` |
| `PATCH` | `/events/:id` | Organizer (owner) | Any of `{ title, description, category, date, location, total_seats, price }` | `200` |
| `DELETE` | `/events/:id` | Organizer (owner) | — | `200` |

### Bookings (`/api/v1/bookings`)

| Method | Endpoint | Access | Request Body / Query | Success Status |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/bookings` | Authenticated | `{ event_id, tickets_booked }` | `201` |
| `GET` | `/bookings` | Authenticated | — | `200` |
| `PATCH` | `/bookings/:id/cancel` | Authenticated (owner) | — | `200` |

## Response Format

**Success:**
```json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

**Error:**
```json
{
  "success": false,
  "message": "Error description"
}
```
