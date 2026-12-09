# Frontend - React (Vite)

React 18 + React Router 6 + Axios, plain CSS (design tokens, light and dark theme). Built to the project documentation:
customer booking module, booking confirmation, admin login, dashboard, booking approval and filtering, service category management.

## Run it

```bash
cd frontend
npm install
cp .env.example .env        # VITE_USE_MOCK=true  ->  runs on built-in demo data
npm run dev                 # http://localhost:5173
npm test                    # 23 tests (API, toasts, tooltips, login, booking and admin flows)
npm run build               # production build in dist/
```

**Demo admin login:** `admin` / `admin123` (demo mode only). Demo data lives in the browser (localStorage) and mirrors the real REST contract.

### Connecting the real backend (Step 3)

Set `VITE_USE_MOCK=false` in `.env`. In development requests to `/api` are proxied to `http://localhost:5000` (see `vite.config.js`).
For Vercel set `VITE_API_URL=https://<your-render-app>.onrender.com/api`. `vercel.json` already contains the SPA rewrite.
Pages never call axios directly - everything goes through `src/api/index.js`, so nothing else changes.

## Advanced features

| Feature | Where |
|---|---|
| **Scroll-triggered animations** | `components/Reveal.jsx` (fade/slide/zoom with stagger), `hooks/useInView.js`, animated timeline, bars, donut and the growing step line on the home page |
| **Micro-interactions** | `Button.jsx` ripple + press feedback, 3D tilt cards (`TiltCard.jsx`), floating labels and shake on invalid fields, copy-reference button morph, animated check mark, confetti after booking, theme toggle spin, hover underline nav |
| **Skeleton screens and loaders** | `Skeleton.jsx` (service cards, stats, table rows, booking page), shimmering lazy images (`LazyImage.jsx`), button spinners, route level `PageLoader` |
| **Parallax scrolling** | `Parallax.jsx` + `hooks/useParallax.js` - hero photo and floating glass cards move at different speeds (no React re-renders, respects reduced motion) |
| **Sticky / floating elements** | sticky shrinking navbar, scroll progress bar, floating "Book now" button, back-to-top button with progress ring, sticky booking summary, sticky showcase column, sticky table header and admin top bar |
| **Toast notifications** | `context/ToastContext.jsx` - success / error / warn / info, auto-dismiss with progress bar, pause on hover, **Undo** action after status changes |
| **Tooltips** | `Tooltip.jsx` - hover and keyboard focus, `aria-describedby`, Escape to close; used on icon buttons, stat cards, chart bars and time hints |
| **More** | dark mode, optimistic updates with rollback, live status polling on the tracking page (toast when the status changes), time-slot availability, quick date chips, saved customer details, calendar (.ics) download, print view, CSV export, pagination and Ctrl+K search focus in admin, route code-splitting, error boundary, protected admin routes with JWT handling, reduced-motion support |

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

## Notes

* Photos in `public/images` come from two MIT-licensed GitHub templates. The licence covers the template code; the photo licences are not stated, so replace them with photos you own before going public.
* The tracking page looks bookings up by reference (for example `BK-4821`). See `backend/README.md` for the small API additions that make this work with MongoDB ids.
