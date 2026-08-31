# Hospital Management System (MERN Stack)

A full-stack hospital appointment & patient management platform built with MongoDB, Express, React and Node.js.

Three roles are supported end-to-end:

- **Admin** — dashboard stats, add/deactivate doctors, view all patients and appointments.
- **Doctor** — view their schedule, confirm/cancel appointments, write digital prescriptions.
- **Patient** — browse doctors, book/cancel appointments, view visit history and prescriptions.

## Tech stack

- **Frontend:** React 19 (Vite), React Router, Tailwind CSS, Axios, react-hot-toast
- **Backend:** Node.js, Express, JWT auth, bcrypt password hashing
- **Database:** MongoDB with Mongoose ODM

## Project structure

```
hospital-management-system/
├── server/            Express API
│   ├── config/         MongoDB connection
│   ├── controllers/    Route handlers
│   ├── middleware/     JWT auth, role guard, error handler
│   ├── models/         Mongoose schemas (User, Doctor, Patient, Appointment, Prescription)
│   ├── routes/         Express routers
│   ├── seed.js          Seeds sample admin/doctors/patients/appointments
│   └── server.js         App entry point
└── client/            React (Vite) frontend
    └── src/
        ├── api/          Axios instance with auth interceptor
        ├── context/       Auth context (login/register/logout)
        ├── components/    Navbar, PrivateRoute, StatusBadge, Spinner
        └── pages/         Home, Login, Register, Doctors, DoctorDetail,
                            PatientDashboard, DoctorDashboard, AdminDashboard
```

## 1. Get MongoDB running

Pick one:

**Option A — Local MongoDB (Windows/Mac/Linux)**
Install MongoDB Community Server from mongodb.com and start it. The default connection string `mongodb://127.0.0.1:27017/hospital_management` will work as-is.

**Option B — MongoDB Atlas (free, no local install)**
1. Create a free cluster at mongodb.com/cloud/atlas
2. Add a database user and allow your IP (or `0.0.0.0/0` for a quick demo)
3. Copy the connection string, e.g. `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/hospital_management`

## 2. Backend setup

```bash
cd server
cp .env.example .env
```

Edit `.env`:
- `MONGO_URI` — your connection string from step 1
- `JWT_SECRET` — replace with any long random string
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — credentials the seed script will create for you

Install dependencies and seed the database:

```bash
npm install
npm run seed
```

`npm run seed` wipes existing data and creates:

| Role    | Email                     | Password    |
|---------|---------------------------|-------------|
| Admin   | admin@hms.com (or your .env value) | Admin@123 (or your .env value) |
| Doctor  | ananya.rao@hms.com (+3 more) | Doctor@123 |
| Patient | amit.verma@example.com (+2 more) | Patient@123 |

Start the API:

```bash
npm run dev      # with auto-reload (nodemon)
# or
npm start
```

The API runs on `http://localhost:5000` by default. Check `http://localhost:5000/api/health` for a quick sanity check.

## 3. Frontend setup

In a second terminal:

```bash
cd client
cp .env.example .env    # VITE_API_URL defaults to http://localhost:5000/api — adjust if needed
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## 4. Try it out

1. Log in as **admin** to see hospital-wide stats and add a new doctor.
2. Log in as a **doctor** to confirm a pending appointment and write a prescription (this marks the visit completed).
3. Log in as a **patient** (or register a brand-new one) to browse doctors, book an appointment, and view prescriptions afterward.

## API overview

| Method | Route | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register a new patient |
| POST | `/api/auth/login` | Public | Login (admin/doctor/patient) |
| GET | `/api/auth/me` | Authenticated | Current user + profile |
| GET | `/api/doctors` | Public | List/search active doctors |
| GET | `/api/doctors/:id` | Public | Doctor details |
| PUT | `/api/doctors/me` | Doctor | Update own profile |
| GET | `/api/doctors/me/appointments` | Doctor | Own appointments |
| GET | `/api/doctors/me/stats` | Doctor | Own dashboard stats |
| GET | `/api/patients/me` | Patient | Own profile |
| PUT | `/api/patients/me` | Patient | Update own profile |
| GET | `/api/patients/me/appointments` | Patient | Own appointments |
| GET | `/api/patients/me/prescriptions` | Patient | Own prescriptions |
| POST | `/api/appointments` | Patient | Book an appointment |
| PATCH | `/api/appointments/:id/cancel` | Patient | Cancel own appointment |
| PATCH | `/api/appointments/:id/status` | Doctor | Confirm/complete/cancel |
| POST | `/api/appointments/:id/prescription` | Doctor | Add prescription (auto-completes visit) |
| GET | `/api/admin/stats` | Admin | Hospital-wide stats |
| POST | `/api/admin/doctors` | Admin | Create a doctor account |
| GET | `/api/admin/doctors` | Admin | List all doctors |
| PUT | `/api/admin/doctors/:id` | Admin | Update a doctor |
| DELETE | `/api/admin/doctors/:id` | Admin | Deactivate a doctor |
| GET | `/api/admin/patients` | Admin | List all patients |
| GET | `/api/admin/appointments` | Admin | List all appointments |

All protected routes expect `Authorization: Bearer <token>`.

## Notes

- Passwords are hashed with bcrypt; auth uses JWT (7-day expiry by default).
- Admin accounts cannot be self-registered — only the seed script creates the first admin. Additional doctors are added through the Admin dashboard.
- This project was built and verified in a sandboxed environment without outbound access to MongoDB's own servers, so the API and React build were validated independently (backend boots cleanly and reaches the DB-connect step; `npm run build` on the frontend completes with no errors). Run the two setup steps above with a real MongoDB connection to see it fully working end-to-end.
