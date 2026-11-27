# EventSphere — Expo & Trade Show Management Platform

EventSphere is a full-stack multi-role expo and trade show management platform built with **React (Vite + Tailwind CSS)**, **Node.js / Express**, **MongoDB (Mongoose)**, and **Socket.IO**. It connects **Organizers**, **Exhibitors**, **Attendees**, and **Administrators** in a single unified workspace.

---

## Technology Stack

- **Frontend:** React 18, Vite 5, Tailwind CSS, Framer Motion, Recharts, Lucide React, React Router v6, Axios, Socket.IO Client, React Hot Toast
- **Backend:** Node.js, Express, MongoDB & Mongoose, Socket.IO, JWT Authentication, Multer (uploads), Helmet, Express Rate Limit
- **Testing:** Jest, Supertest

---

## How to Run

### Prerequisites
- Node.js 18+
- MongoDB running locally on `mongodb://127.0.0.1:27017/eventsphere` (or configure `MONGO_URI` in `server/.env`)

### 1. Backend Setup
```bash
cd server
npm install
# Configure server/.env (PORT=5000, MONGO_URI=mongodb://127.0.0.1:27017/eventsphere, JWT_SECRET=...)
npm run dev
```

### 2. Frontend Setup
```bash
cd client
npm install
npm run dev
```
- Frontend runs at `http://localhost:5173`
- Backend API runs at `http://localhost:5000/api/v1`

### 3. Run Backend Tests
```bash
cd server
npm test
```

### 4. Production Frontend Build
```bash
cd client
npm run build
```

---

## Test Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@eventsphere.com` | `Admin@123456` |

*(Additional Organizer, Exhibitor, and Attendee accounts can be registered via `/register` or `POST /api/v1/auth/register`.)*

---

## API Endpoints (Grouped by Domain)

Base URL: `http://localhost:5000/api/v1`

### Authentication (`/auth`)
- `POST /auth/register` — Register a new user (attendee, exhibitor, organizer)
- `POST /auth/login` — Authenticate and receive JWT token
- `GET /auth/me` — Get current authenticated user
- `POST /auth/forgot-password` — Request password reset
- `POST /auth/reset-password/:token` — Reset password

### Expos (`/expos`)
- `GET /expos` — List expos (supports `?search=`, `?category=`, `?status=`, `?city=`, `?sort=`, `?page=`, `?limit=`)
- `GET /expos/featured` — Get featured expos
- `GET /expos/categories` — Get expo categories
- `GET /expos/:id` — Get single expo details
- `POST /expos` — Create expo (Organizer / Admin)
- `PUT /expos/:id` — Update expo (Organizer owner / Admin)
- `DELETE /expos/:id` — Delete expo (Organizer owner / Admin)

### Floor Plans & Booths (`/booths`)
- `GET /booths/floorplan/:expoId` — Get floor plan booths with status, exhibitor, size, and `{x,y,row,col}` position
- `POST /booths/generate/:expoId` — Generate grid floor plan (`rows`, `cols`) (Organizer / Admin)
- `PATCH /booths/:boothId/assign` — Atomically assign booth to an approved application (Organizer / Admin)
- `POST /booths/:boothId/request` — Exhibitor requests/reserves an available booth

### Sessions & Bookmarks (`/sessions`)
- `GET /sessions?expoId=X` — List sessions for an expo (also `/sessions/expo/:expoId`)
- `GET /sessions/:id` — Get single session
- `POST /sessions` — Create session (Organizer / Admin)
- `PUT /sessions/:id` — Update session (Organizer / Admin)
- `DELETE /sessions/:id` — Delete session (Organizer / Admin)
- `POST /sessions/:id/register` — Register for session (capacity & duplicate checked)
- `DELETE /sessions/:id/register` — Cancel session registration
- `GET /sessions/my` — Get attendee's registered sessions
- `POST /sessions/:id/bookmark` — Bookmark a session
- `DELETE /sessions/:id/bookmark` — Remove session bookmark
- `GET /sessions/bookmarked` — Get attendee's bookmarked sessions

### Exhibitors (`/exhibitors`)
- `GET /exhibitors` — Public exhibitor directory (supports `?q=`, `?industry=`, `?expoId=`)
- `GET /exhibitors/me` — Get own exhibitor profile
- `PUT /exhibitors/me` — Update own exhibitor profile
- `GET /exhibitors/me/applications` — Get own exhibitor applications
- `GET /exhibitors/me/booth` — Get own assigned booth
- `GET /exhibitors/me/staff` — Get exhibitor staff list
- `POST /exhibitors/me/staff` — Add exhibitor staff member
- `DELETE /exhibitors/me/staff/:staffId` — Remove exhibitor staff member

### Applications (`/applications`)
- `GET /applications` — List exhibitor applications
- `POST /applications` — Submit exhibitor application for an expo
- `PATCH /applications/:id/approve` — Approve application (Organizer / Admin)
- `PATCH /applications/:id/reject` — Reject application with reason (Organizer / Admin)

### Registrations (`/registrations`)
- `POST /registrations` / `POST /registrations/expo/:expoId` — Register attendee for an expo
- `GET /registrations/my` — Get attendee's expo registrations
- `GET /registrations/expo/:expoId` — List registrations for an expo (Organizer / Admin)
- `PUT /registrations/:id/cancel` / `DELETE /registrations/:id` — Cancel registration (if expo has not started)

### Dashboard & Analytics (`/dashboard`, `/analytics`)
- `GET /dashboard/organizer/expos` — Organizer's expos with aggregated stats
- `GET /dashboard/organizer/applications` — Applications for organizer's expos
- `GET /dashboard/organizer/analytics` — 30-day registration trend

### Users (`/users`)
- `GET /users` — List users with pagination/search (Admin)
- `GET /users/me` / `PUT /users/me` — Get/update current user profile
- `PATCH /users/:id/status` — Activate/deactivate user (Admin)
- `PATCH /users/:id/role` — Change user role (Admin)
- `DELETE /users/:id` — Delete user (Admin)

### Messaging, Notifications, Appointments, Feedback & Uploads
- `GET /messages/conversations`, `GET /messages/conversation/:conversationId`, `POST /messages` — Real-time messaging
- `GET /notifications/my` (and `GET /notifications`), `PUT /notifications/:id/read`, `PUT /notifications/read-all`, `DELETE /notifications/:id`
- `GET /appointments/my`, `POST /appointments` — Exhibitor-attendee meeting scheduling
- `POST /feedback`, `GET /feedback/expo/:expoId`, `GET /feedback/my` — Expo/session/exhibitor reviews
- `POST /uploads/image` — Image upload

---

## Feature Completeness Checklist

- [x] Role-based authentication & protected routes (Admin, Organizer, Exhibitor, Attendee)
- [x] Public landing page, explore/filter page, expo detail page (Overview, Exhibitors, Schedule, Floor Plan)
- [x] Organizer suite: KPI dashboard + 30-day analytics chart, Expo CRUD, Application review, Schedule CRUD, Interactive Grid Floor Plan builder & atomic booth assignment
- [x] Admin suite: User management (status, role, CSV export), Expo management, Application review, Schedule management, Settings
- [x] Exhibitor portal: Dashboard with application stepper, Profile & logo upload, Products, Staff management, Browse & Apply for Expos, Interactive Booth Selection, Real-time Messaging & Notifications
- [x] Attendee portal: Dashboard with digital pass, Explore & Register for Expos, My Registrations & cancellation, Schedule & Bookmarks, Read-only Floor Plan, Exhibitor Directory, Appointments, Messaging & Notifications
- [x] Real-time Socket.IO events (`announcement`, `applicationUpdate`, `boothAssigned`, `newMessage`)
- [x] Backend Jest + Supertest suite (8 suites, 51 tests passing)

---

## Known Limitations

- `POST /api/v1/feedback` requires authentication (`protect` middleware) as well as `expoId` and `rating`; unauthenticated submissions from the public Contact page are handled gracefully with a client-side fallback notice.
- Some organizer/admin pages rely on the seeded MongoDB database; empty states are displayed when no records exist.
