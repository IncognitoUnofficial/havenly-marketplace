# Havenly Marketplace

A short-stay and long-stay home rental marketplace. Backend is Django + Django REST Framework + PostgreSQL; frontend is React (Vite). Originally imported from a Claude Design project, then rebuilt with a real backend and full frontend wiring — see `backend/apps/*` and `frontend/src/pages/*`.

## Prerequisites

- Python 3.13+
- Node 18+
- Docker Desktop (for PostgreSQL)

## First-time setup

**1. Database**

```
cd backend
docker compose up -d
```

Starts Postgres 17 in a container, isolated from any system Postgres install, on `localhost:5433` (see `backend/docker-compose.yml`).

**2. Backend**

```
cd backend
python -m venv venv
./venv/Scripts/pip install -r requirements.txt      # Windows
# source venv/bin/activate && pip install -r requirements.txt   # macOS/Linux

cp .env.example .env
./venv/Scripts/python manage.py migrate
./venv/Scripts/python manage.py createsuperuser
```

**3. Frontend**

```
cd frontend
npm install
```

## Running it

Each time, in two separate terminals:

```
cd backend && ./venv/Scripts/python manage.py runserver 8000
cd frontend && npm run dev
```

- App: http://localhost:5173
- API (browsable DRF): http://localhost:8000/api/listings/
- Admin: http://localhost:8000/admin/ (log in with the superuser you created)

Make sure `docker compose up -d` (in `backend/`) has been run first, or the backend will fail to connect to Postgres.

## Project layout

```
backend/
  config/            Django settings, root urls
  apps/
    users/            custom User, host applications, notification/currency preferences
    listings/         Listing, Amenity, ListingPhoto
    bookings/         Booking + the overlap/instant-book/auto-decline business logic (see services.py)
    messaging/        Conversation, Message
    reviews/          Review (gated on a completed booking)
    favorites/        saved listings
frontend/
  src/
    pages/            one file per screen (Home, Browse, ListingDetail, Booking, Trips, HostDashboard, ...)
    components/       shared UI (nav, cards, calendar, photo placeholder, ...)
    design-system/    ported design-system primitives (Button, Input, ListingCard, ...)
    api/              fetch wrappers, one module per backend resource
    auth/             AuthContext, FavoritesContext, ThemeContext, route guards
```

## Business rules worth knowing

- **Instant Book** listings confirm short stays immediately (DB-level exclusion constraint prevents double-booking). Non-instant listings, and all long stays, go to `pending` and need the host to accept — a pending request does **not** block the calendar, so multiple guests can request the same dates.
- Pending requests auto-**expire** 24h after creation if the host doesn't respond (lazy check on read, see `apps/bookings/services.py::expire_stale_bookings`).
- Becoming a host requires a separate application, approved via `/admin/` (`HostApplication` — select rows, use the "Approve selected" admin action). There's no self-serve approval UI on purpose.
- Payments are data-model only (`Booking.payment_status`) — no real payment gateway is wired up.

## Replacing the placeholder images

Two different things currently render as placeholders, for two different reasons:

**1. Listing photos** (the tinted "MAIN PHOTO" / "Photo" boxes) — these are placeholders only because no photos have been uploaded for most listings, not a limitation of the code. Real upload is already wired up:
- As a host, go to **Host Dashboard → pencil icon on a listing → Photos** (or the Photos step of **New listing**) and use the "Add photo" tile — it's a real file input that uploads to the backend and serves the image back immediately.
- Uploaded photos are saved under `backend/media/listings/...` and served at `/media/...` (proxied by Vite in dev). In production you'd point `MEDIA_ROOT`/`MEDIA_URL` at real object storage (S3, etc.) instead of local disk — that's the only part not production-ready as-is.

**2. The Havenly logo** (the heart-in-a-pin mark + wordmark, in `frontend/src/components/HavenlyLogo.jsx`) — this one **is** a stand-in. The design project's actual logo PNGs (`logo-full-color.png`, `logo-horizontal-*.png`, etc.) came back oversized from the design tool during import and couldn't be pulled in full resolution, so I built a simple inline SVG substitute in the brand colors instead of shipping a broken `<img>`.
  To swap in the real logo:
  1. Get the actual PNG/SVG files (re-export from the Claude Design project, or from wherever the brand assets live) and drop them in `frontend/public/assets/` (e.g. `logo-horizontal-color.png`, `logo-horizontal-reversed.png`, `logo-full-color.png`, `logo-full-reversed.png`).
  2. In `HavenlyLogo.jsx`, replace the inline `<Mark>`/`<span>` markup with an `<img src={`/assets/logo-${layout}-${variant}.png`} height={height} alt="Havenly" />` (matching whatever filenames you actually use).
  3. Nothing else references the logo directly — every screen imports `HavenlyLogo`, so this one file is the only place to change.

## Tests

```
cd backend
./venv/Scripts/python manage.py test apps.bookings
```

Covers the booking-overlap exclusion constraint and the 24h auto-decline behavior.
