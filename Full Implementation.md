# Smart Park & Share — Full Implementation Plan

## Context

A company relocated its HQ 50 km away, creating two collateral problems: employees face long daily commutes and no parking exists at the new site. The CEO wants a mobile app that (1) coordinates employee carpooling and (2) manages real-time parking reservations at HQ. This is a greenfield project — the `/Users/sumitranjan/Projects/smart_park` directory is empty.

The project has two required stages:
- **Identification stage**: content priorities, data model, application scenarios
- **Design stage**: design thinking — empathize, define, ideate, prototype, test

---

## Stage 1: Identification

### 1.1 App Environment

**Platform**: iOS + Android via **Expo (React Native)**
- Single codebase for both platforms
- Expo Router for file-based navigation
- EAS Build for production binaries
- OTA updates without app store re-approval

**Backend**: **Supabase**
- PostgreSQL for relational data (users, cars, trips, spaces, reservations, ratings)
- Supabase Auth (JWT + email/password, optional Google OAuth)
- Supabase Realtime for live parking space updates and carpool changes
- Supabase Edge Functions for notifications, rating aggregation, expired reservation cleanup
- Supabase Storage for profile photos and car photos

### 1.2 Critical Data

**Users** — id, email, phone, full_name, profile_image_url, avg_rating, created_at  
**Cars** — id, user_id (FK), make, model, year, license_plate, color, seats  
**Carpool Trips** — id, driver_id (FK), car_id (FK), departure_location, lat/lng, destination_location, lat/lng, departure_time, available_seats, status  
**Carpool Passengers** — id, trip_id (FK), passenger_id (FK), status, rating_by_passenger, rating_by_driver  
**Parking Zones** — id, zone_name, total_spaces  
**Parking Spaces** — id, zone_id (FK), space_number, is_disabled_access, status (available/reserved/occupied)  
**Parking Reservations** — id, user_id (FK), space_id (FK), trip_id (FK nullable), reserved_from, reserved_until, status  
**Ratings** — id, rater_id (FK), ratee_id (FK), trip_id (FK), score (1-5), review_text  
**User Metrics** — user_id (FK), total_trips, total_carpools, avg_rating, co2_saved_kg  

### 1.3 Application Scenarios

**Scenario A — Employee Offers a Ride**
1. Driver logs in → navigates to Carpool tab
2. Selects "Offer a Ride" → picks their registered car
3. Sets pickup city, departure time, available seats
4. Trip published → other employees see it in real-time feed

**Scenario B — Employee Finds a Ride**
1. Passenger logs in → browses Carpool tab
2. Filters by date/time/departure area
3. Views trip details, driver rating, car info
4. Requests a seat → driver gets push notification to confirm

**Scenario C — Parking Reservation**
1. User selects Parking tab → sees live grid of HQ spaces
2. Space colors: green = available, orange = reserved, red = occupied (updates in real-time via Supabase Realtime)
3. Taps an available space → selects time window → confirms reservation
4. Can optionally link to a carpool trip (to show they are coming by carpool)
5. QR code generated for parking gate access

**Scenario D — Post-Trip Rating**
1. After trip completes, both driver and passenger receive push notification
2. Rate each other 1-5 stars + optional text review
3. Ratings update the user's avg_rating in real-time via Edge Function trigger

---

## Stage 2: Design (Design Thinking)

### 2.1 Empathize

**Pain points identified:**
- Employees driving solo = traffic congestion + fuel cost + emissions
- No guaranteed parking = anxiety arriving at work
- No trusted way to know which colleagues are driving the same route
- Social friction: people don't know each other across departments

**User groups:**
- **Drivers** — own a car, willing to share, want to offset fuel cost, need a guaranteed parking space
- **Passengers** — no car or prefer not to drive, need reliable ride, care about driver trustworthiness
- **Admins** — manage parking zones, view occupancy, generate reports

### 2.2 Define

**Problem statement**: "Company employees need a single trusted platform where they can coordinate shared rides between the two cities and reserve the limited parking spaces available at the new HQ — removing the daily uncertainty of both commute and parking."

**Success metrics:**
- ≥ 30% reduction in single-occupancy vehicles arriving at HQ within 3 months
- ≥ 90% parking space utilization (no wasted spaces)
- ≥ 4.0 avg user rating across the platform
- ≤ 2 min to book a parking space or join a carpool

### 2.3 Ideate

**Core features (must-have):**
1. User registration + auth (email/password, company domain validation)
2. Car registration (make, model, plate, seats, color)
3. Carpool: offer rides + search/join rides
4. Parking: real-time space grid + reserve by time window
5. Rating system (after each carpool trip)
6. Dashboard: personal metrics (trips, CO2 saved, avg rating)

**Secondary features (nice-to-have):**
- Map view showing carpool routes + passenger pickup points
- Recurring trip scheduling ("I drive every Monday and Wednesday at 8am")
- Notification center for ride confirmations, reminders, ratings

**Admin web dashboard (in-scope):**
- Separate browser-based React app for company admins
- Real-time parking occupancy view (color-coded zone heatmap, live counts)
- Carpool metrics (trips today, active passengers, CO2 saved fleet-wide)
- User management (list users, assign admin role, deactivate accounts)
- Parking zone & space management (add zones, enable/disable individual spaces)
- Reservation history and audit log

### 2.4 Prototype — Screen Map

```
Auth Stack
├── Splash / Onboarding (3 slides)
├── Login
└── Sign Up

Main Tabs (logged in)
├── Dashboard
│   ├── Personal metrics card (trips, CO2, rating)
│   ├── Today's carpool summary
│   └── Today's parking reservation
├── Carpool
│   ├── Browse trips (date filter, map toggle)
│   ├── Offer a Ride (form: car, route, time, seats)
│   ├── Trip Detail (driver info, car, passengers, confirm seat)
│   └── My Trips (active + history)
├── Parking
│   ├── Zone selector
│   ├── Space grid (real-time colors)
│   ├── Reserve space (time picker)
│   └── My Reservations (active + history)
└── Profile
    ├── Personal info + photo
    ├── My Cars (list + add/remove)
    ├── Rating history
    └── Settings (notifications, logout)

Modals
├── Rate Trip (star + text)
├── Car Add/Edit form
└── Reservation confirmation + QR code
```

### 2.5 Test — Verification Plan

- Unit test: Supabase query functions in `src/api/*.ts`
- Integration test: real-time subscription picks up DB change within 2s
- E2E test (Detox or manual): full carpool booking flow, parking reservation flow
- Manual: two devices, one books a space, other sees it turn orange in < 2s

---

## Implementation Plan

### Tech Stack (Final)

| Layer | Choice |
|-------|--------|
| Mobile | Expo SDK 52 + React Native + TypeScript |
| Navigation | Expo Router v4 (file-based) |
| Backend | Supabase (PostgreSQL + Auth + Realtime + Storage) |
| State | React Context + React Query (TanStack Query) |
| Styling | NativeWind (Tailwind for RN) or StyleSheet |
| Maps | react-native-maps (optional, secondary) |
| Push | Expo Notifications + Supabase Edge Functions |
| Admin Web | React + Vite + TypeScript + Tailwind CSS + Recharts |
| Admin Realtime | Supabase Realtime subscriptions (same DB, admin role) |

### Project Structure

```
smart_park/
├── admin/                        # React web admin dashboard
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx     # Overview: occupancy + carpool stats
│   │   │   ├── Parking.tsx       # Real-time zone heatmap + space grid
│   │   │   ├── Carpools.tsx      # Active trips, passenger counts
│   │   │   ├── Users.tsx         # User list, role management
│   │   │   └── Reports.tsx       # Historical metrics, CSV export
│   │   ├── components/
│   │   │   ├── OccupancyHeatmap.tsx   # Recharts-based zone occupancy
│   │   │   ├── LiveSpaceGrid.tsx      # Real-time space status grid
│   │   │   ├── MetricCard.tsx
│   │   │   └── UserTable.tsx
│   │   ├── api/
│   │   │   └── supabase.ts       # Same Supabase client, admin role
│   │   ├── hooks/
│   │   │   └── useRealtimeOccupancy.ts
│   │   └── main.tsx
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
│
├── app/                          # Expo Router pages
│   ├── (auth)/
│   │   ├── _layout.tsx
│   │   ├── login.tsx
│   │   └── signup.tsx
│   ├── (app)/
│   │   ├── _layout.tsx           # Tab navigator
│   │   ├── dashboard/index.tsx
│   │   ├── carpool/
│   │   │   ├── index.tsx
│   │   │   ├── create.tsx
│   │   │   ├── [id].tsx
│   │   │   └── my-trips.tsx
│   │   ├── parking/
│   │   │   ├── index.tsx
│   │   │   ├── [zoneId].tsx
│   │   │   └── my-reservations.tsx
│   │   └── profile/
│   │       ├── index.tsx
│   │       ├── cars.tsx
│   │       └── settings.tsx
│   ├── _layout.tsx               # Root (auth guard)
│   └── index.tsx                 # Redirect to auth or app
├── src/
│   ├── api/
│   │   ├── supabase.ts           # Supabase client init
│   │   ├── auth.ts               # signUp, signIn, signOut, getUser
│   │   ├── cars.ts               # getCars, addCar, deleteCar
│   │   ├── carpool.ts            # getTrips, createTrip, joinTrip, etc.
│   │   ├── parking.ts            # getZones, getSpaces, reserveSpace
│   │   ├── ratings.ts            # submitRating, getUserRatings
│   │   └── realtime.ts           # subscribeToSpaces, subscribeToTrips
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useCarpool.ts
│   │   ├── useParking.ts
│   │   └── useRealtimeSpaces.ts
│   ├── components/
│   │   ├── TripCard.tsx
│   │   ├── SpaceGrid.tsx         # Color-coded parking grid
│   │   ├── RatingModal.tsx
│   │   ├── CarCard.tsx
│   │   ├── MetricsBanner.tsx
│   │   └── ui/                   # Button, Input, Badge, Avatar, etc.
│   ├── contexts/
│   │   └── AuthContext.tsx
│   ├── types/
│   │   ├── database.ts           # Supabase generated types
│   │   └── index.ts              # App-level interfaces
│   └── utils/
│       ├── constants.ts
│       ├── validation.ts
│       └── formatting.ts
├── supabase/
│   └── migrations/
│       ├── 001_init_schema.sql
│       ├── 002_rls_policies.sql
│       └── 003_seed_parking_zones.sql
├── assets/
│   ├── images/
│   └── fonts/
├── app.json
├── eas.json
├── tsconfig.json
├── package.json
└── .env.local                    # EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_ANON_KEY
```

### Database Migration Order

1. `001_init_schema.sql` — All tables (users, cars, carpool_trips, carpool_passengers, parking_zones, parking_spaces, parking_reservations, ratings, user_metrics) + indexes
2. `002_rls_policies.sql` — Row-Level Security (users see their own data; read-only access to shared trips/spaces)
3. `003_seed_parking_zones.sql` — Seed HQ parking zones and spaces

Key RLS policies:
- `users`: users can read/update only their own row
- `cars`: users CRUD own cars, read others' cars when on a shared trip
- `carpool_trips`: all authenticated users can read open trips; only driver can update/delete
- `parking_spaces`: all authenticated users can read; reservation system controls writes
- `ratings`: rater can insert; both parties can read

### Implementation Phases

**Phase 1 — Project Bootstrap (Day 1)**
- `npx create-expo-app smart_park --template expo-template-blank-typescript`
- Install: `@supabase/supabase-js`, `expo-router`, `expo-secure-store`, `expo-notifications`, `react-native-maps`, `@tanstack/react-query`
- Configure Expo Router, NativeWind, TypeScript paths
- Set up `.env.local` with Supabase credentials
- `git init` + initial commit

**Phase 2 — Auth Flow (Day 2)**
- Supabase project creation + enable email auth
- Run migration 001 + 002
- Build `src/api/auth.ts` + `AuthContext.tsx`
- Build Login + Signup screens with validation
- Auth guard in root `_layout.tsx`
- Secure JWT storage via `expo-secure-store`

**Phase 3 — Profile + Car Management (Day 3)**
- Profile screen with avatar upload (Supabase Storage)
- Car list screen + Add Car form (plate, make, model, year, color, seats)
- Edit/delete car
- Hook up `src/api/cars.ts`

**Phase 4 — Carpool Module (Days 4-6)**
- Browse trips screen with date/time filter
- Create Trip form: pick your car, set departure location, time, available seats
- Trip Detail screen: driver info, car details, passengers, request seat button
- My Trips screen: active trips + history tabs
- Push notification on seat request confirmation

**Phase 5 — Parking Module (Days 7-9)**
- Parking zone list screen
- Space grid screen: color-coded grid (green/orange/red per status)
- Wire up Supabase Realtime subscription for live status updates
- Reserve Space: time picker → confirm → QR code modal
- My Reservations screen: upcoming + past
- Auto-release reservations via Edge Function cron (cleanup expired)

**Phase 6 — Rating System (Day 10)**
- Post-trip rating modal: 1-5 stars + text review
- Trigger push notification after trip.status changes to 'completed'
- Edge Function: `calculate-ratings.ts` updates user_metrics.avg_rating
- Rating history on profile screen

**Phase 7 — Dashboard + Metrics (Day 11)**
- Dashboard screen: today's carpool + today's parking reservation cards
- Metrics section: total trips, CO2 saved (km × 0.21 kg/km), avg rating
- User Metrics table updated via Postgres triggers

**Phase 8 — Admin Web Dashboard (Days 12-13)**
- Bootstrap React + Vite app in `admin/`
- Supabase auth with admin role gate (redirect non-admins)
- Dashboard page: total active users, spaces occupied right now (Realtime), trips today
- Parking page: live zone occupancy heatmap via Recharts + `useRealtimeOccupancy` hook
- Users page: data table with role toggle (user ↔ admin) and deactivate action
- Deploy to Vercel or Netlify (static build, env vars for Supabase URL/key)

**Phase 9 — Polish + Testing (Days 14-15)**
- Loading states, error states, empty states for all screens
- Form validation (phone, license plate, seat count)
- Onboarding flow (3-slide carousel for new users)
- E2E manual test: full carpool flow + parking reservation flow on two devices
- Admin dashboard: verify real-time space updates appear in < 2s
- EAS Build for TestFlight + Google Play internal testing

### Key Files to Create (Critical Path)

**Mobile app:**
1. `src/api/supabase.ts` — single Supabase client used everywhere
2. `src/contexts/AuthContext.tsx` — global auth state + session listener
3. `app/_layout.tsx` — root layout with auth redirect logic
4. `supabase/migrations/001_init_schema.sql` — full database schema
5. `supabase/migrations/002_rls_policies.sql` — security policies + admin role
6. `src/hooks/useRealtimeSpaces.ts` — Supabase Realtime subscription hook
7. `src/components/SpaceGrid.tsx` — real-time parking grid component

**Admin dashboard:**
8. `admin/src/main.tsx` — React app entry + Supabase admin client
9. `admin/src/hooks/useRealtimeOccupancy.ts` — live zone occupancy subscription
10. `admin/src/pages/Parking.tsx` — heatmap + live space grid

### Verification Checklist

**Mobile app:**
- [ ] `npx expo start` → app loads on Expo Go / iOS Simulator
- [ ] Sign up with email → verify email → redirect to Dashboard
- [ ] Add a car → appears in Profile > My Cars
- [ ] Offer a carpool trip → appears in Browse screen
- [ ] Join a trip from second account → driver sees notification
- [ ] Open parking grid on two devices → reserve space on one → other sees orange in < 2s
- [ ] Complete trip → both parties see rating prompt
- [ ] Rate → Dashboard metrics update
- [ ] RLS check: user A cannot see user B's reservations in Supabase Studio

**Admin web dashboard:**
- [ ] Admin login → redirects non-admin users back to login
- [ ] Dashboard shows live count of occupied spaces (updates when a mobile user reserves)
- [ ] Parking page heatmap re-renders within 2s of a reservation change
- [ ] Users page: toggle a user to admin role → that user can access admin dashboard
- [ ] Reports page: export CSV of trips/reservations for a date range
