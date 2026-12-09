# Backend (Step 3 - not built yet)

Node.js + Express + Mongoose + JWT + bcrypt, as described in the project documentation.
The folders below are placeholders (`.gitkeep`) so the structure exists on GitHub from day one.

```
backend/
├── config/        db connection (MongoDB Atlas / local), env loading
├── controllers/   authController, bookingController, serviceController
├── middleware/    auth (JWT verify), error handler, validation
├── models/        User, Booking, ServiceCategory
├── routes/        authRoutes, bookingRoutes, serviceRoutes
└── server.js      Express app entry
```

## REST contract the frontend already implements

The React app (`frontend/src/api/index.js`) calls exactly these endpoints. Responses are plain JSON documents (no wrapper object).

| Method | Path | Auth | Body / response |
|---|---|---|---|
| POST | `/api/auth/login` | public | `{ username, password }` -> `{ token, user: { username, role } }`. 401 `{ message }` on bad credentials |
| POST | `/api/bookings` | public | `{ customerName, phone, vehicleNumber, serviceType, date, time, notes? }` -> created booking (status `Pending`). 409 if the slot is full |
| GET | `/api/bookings` | **admin** | array of bookings |
| GET | `/api/bookings/:id` | public | one booking. Accept the Mongo `_id` **or** the short reference (see below). 404 if missing |
| PUT | `/api/bookings/:id/status` | **admin** | `{ status }` where status is `Pending` / `Approved` / `Completed` / `Rejected` -> updated booking |
| DELETE | `/api/bookings/:id` | **admin** | `{ message }` |
| GET | `/api/services` | public | array of `{ _id, name, description, duration? }` |
| POST | `/api/services` | **admin** | `{ name, description, duration? }` -> created service. 409 on duplicate name |

Admin routes expect `Authorization: Bearer <JWT>`. A 401 on any admin route logs the admin out in the UI.

### Small additions recommended for Step 3 (the UI is already ready for them)

1. **Booking reference** - give every booking a short unique `reference` (for example `BK-4821`) and let `GET /api/bookings/:id` accept it. The tracking page asks customers for this reference; the UI shows it with `shortRef()`.
2. **Availability** - `GET /api/bookings/availability?date=YYYY-MM-DD` -> `{ date, booked: ["10:30", ...] }` (times whose capacity is used up). If the endpoint is missing the UI simply shows every slot as free, and the `POST` 409 still protects against double booking.
3. Optional booking fields the UI already sends: `notes` (string). Optional service field: `duration` (string such as "30 min").

### Booking document (from the PDF)

```js
{ customerName, phone, vehicleNumber, serviceType, date: "YYYY-MM-DD", time: "HH:mm",
  status: "Pending" | "Approved" | "Completed" | "Rejected", createdAt }
```

CORS: allow the frontend origin (Vercel URL and `http://localhost:5173`).
