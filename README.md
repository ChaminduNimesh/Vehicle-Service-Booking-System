# Vehicle Service Booking System (MERN)

DriveCare Auto Service - customers book and track vehicle services online; admins approve, complete and manage bookings.

```
vehicle-service-app/
├── backend/      Node + Express + MongoDB API   (folders ready, built in Step 3)
└── frontend/     React app                      (done - Step 2)
```

## Folder structure

```
frontend/
├── public/images/        photos + logo
└── src/
    ├── api/              client.js (axios), mock.js (demo backend), index.js (one entry point)
    ├── components/       UI building blocks, layouts, charts, booking widgets
    ├── context/          AuthContext, ThemeContext, ToastContext
    ├── hooks/            useInView, useParallax, useCountUp, useAsync, usePolling, ...
    ├── pages/            Home, Services, Book, Track, BookingConfirmation, AdminLogin, AdminDashboard, AdminBookings, AdminServices
    ├── styles/           tokens, base, animations, layout, components, pages, admin
    ├── utils/            constants, format, validators, csv, calendar
    ├── test/             test setup and helpers
    ├── App.jsx           routes (lazy loaded)
    └── main.jsx          providers + entry
```
```
backend/
├── config/        db connection (MongoDB Atlas / local), env loading
├── controllers/   authController, bookingController, serviceController
├── middleware/    auth (JWT verify), error handler, validation
├── models/        User, Booking, ServiceCategory
├── routes/        authRoutes, bookingRoutes, serviceRoutes
└── server.js      Express app entry
```


