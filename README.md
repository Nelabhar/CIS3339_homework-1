# CIS 3339 Homework 1 – Student Management System

A full-stack Student Management System migrated from plain HTML/JavaScript and JSON-file storage to:

- **Frontend:** Vue 3 (Composition API, `<script setup>`), Vue Router, Pinia, built with Vite
- **Backend:** Node.js + Express 5 REST API
- **Database:** MongoDB Community Edition (local) via Mongoose

Features: add / search / display / delete students; add / list / delete courses; enroll students in courses; list the students in a course. Duplicate students, courses, and enrollments are rejected, and deleting a student or course also removes their enrollments.

---

## Required Software

| Software | Version |
| --- | --- |
| Node.js | 20.19+ or 22.12+ (required by Vite 7) |
| npm | 10+ (bundled with Node.js) |
| MongoDB Community Edition | 6.0 or newer, running locally on port 27017 |
| A modern web browser | Chrome, Edge, Firefox, or Safari |

## Environment Variables

The real configuration file is committed at **`backend/.env`**:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/cis3339_homework1
PORT=3000
```

| Variable | Purpose | Default |
| --- | --- | --- |
| `MONGODB_URI` | Local MongoDB connection string (no credentials) | `mongodb://127.0.0.1:27017/cis3339_homework1` |
| `PORT` | Port for the Express server | `3000` |

No database setup is needed. On startup the server creates the `cis3339_homework1` database, the `students`, `courses`, and `enrollments` collections, and all unique indexes automatically, even if the database is empty or does not exist yet.

---

## Start MongoDB Community Edition

Start the local MongoDB service before starting the app.

- **Windows:** MongoDB is normally installed as the "MongoDB" Windows service and starts automatically. If not, run `net start MongoDB` in an Administrator terminal, or open *Services* and start **MongoDB Server**.
- **macOS (Homebrew):** `brew services start mongodb-community`
- **Linux (systemd):** `sudo systemctl start mongod`
- **Any OS (manual):** `mongod --dbpath <path-to-an-empty-data-folder>`

You can check it is running with `mongosh` (it should connect to `mongodb://127.0.0.1:27017`).

## Install, Build, and Run (Production)

Run these commands from the **project root** (the folder that contains this README):

```bash
npm install      # installs root, backend/, and frontend/ dependencies
npm run build    # builds the Vue app into frontend/dist
npm start        # starts Express, which serves the API and the built Vue app
```

Then open: **http://localhost:3000**

The terminal shows `Server is running on http://localhost:3000` and then `Connected to MongoDB at mongodb://127.0.0.1:27017/cis3339_homework1`. If MongoDB isn't running yet, the server keeps retrying every 5 seconds. The page loads, and API calls return a clear "database is not available" message until the connection succeeds.

### Development mode (optional)

Use two terminals for hot reload:

```bash
npm run dev:backend    # Express API on http://localhost:3000
npm run dev:frontend   # Vite dev server on http://localhost:5173 (proxies /api to :3000)
```

---

## Project Structure

```
.
├── package.json              # root scripts: install / build / start
├── backend/
│   ├── .env                  # local MongoDB config (committed on purpose)
│   ├── server.js             # Express app: API + serves frontend/dist + history fallback
│   ├── db/connection.js      # Mongoose connection, retry, auto-creates collections/indexes
│   ├── models/               # Student, Course, Enrollment schemas
│   ├── routes/               # students, courses, enrollments REST routes
│   └── middleware/errors.js  # 503 when DB is down, JSON error handler
└── frontend/
    ├── vite.config.js
    └── src/
        ├── main.js, App.vue
        ├── router/           # Vue Router (history mode)
        ├── stores/           # Pinia: students, courses, enrollments, notifications
        ├── services/         # API client + client-side validation
        ├── components/       # reusable UI components
        └── views/            # StudentsView, CoursesView, EnrollmentsView, NotFoundView
```

## REST API

All responses are JSON. Errors look like `{ "error": "message" }`.

| Method | Endpoint | Description | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/api/health` | Server and database status | 200 | |
| GET | `/api/students?search=term` | All students, or search by partial name / exact ID | 200 | |
| GET | `/api/students/:studentId` | One student | 200 | 404 |
| POST | `/api/students` | Add `{ name, studentId, phone, zip }` | 201 | 400, 409 duplicate ID |
| DELETE | `/api/students/:studentId` | Delete student **and their enrollments** | 200 | 404 |
| GET | `/api/courses` | All courses | 200 | |
| GET | `/api/courses/:courseId` | One course | 200 | 404 |
| POST | `/api/courses` | Add `{ courseId, name }` | 201 | 400, 409 duplicate ID |
| DELETE | `/api/courses/:courseId` | Delete course **and its enrollments** | 200 | 404 |
| GET | `/api/courses/:courseId/students` | Students enrolled in a course | 200 | 404 |
| GET | `/api/enrollments` | All enrollments with student and course details | 200 | |
| POST | `/api/enrollments` | Enroll `{ studentId, courseId }` | 201 | 400, 404 unknown student/course, 409 duplicate |
| DELETE | `/api/enrollments/:id` | Remove one enrollment | 200 | 404 |

Every `/api` route returns **503** if MongoDB is unavailable.

## Data Model and Integrity

- **students:** `name`, `studentId` (unique, digits), `phone`, `zip` (5 digits or ZIP+4)
- **courses:** `courseId` (unique, stored upper-case, e.g. `CIS 3339`), `name`
- **enrollments:** `student` → students `_id`, `course` → courses `_id`, with a **unique compound index on (student, course)**

An enrollment can only be created for a student and course that exist. Deleting a student or a course removes the matching enrollments. Unique indexes reject duplicates even when two requests arrive at the same time.

## Quick Test Walkthrough

1. **Students:** add John / 1001 / 555-1234 / 77001 and Jane / 1002 / 555-5678 / 77002. Search `John`. Try adding ID `1001` again and it's rejected. Delete John.
2. **Courses:** add `CIS 3339` – Enterprise Applications Development and `CIS 3368` – Advanced Object-Oriented Programming. Click **List Courses**. Adding `CIS 3339` again is rejected.
3. **Enrollments:** enroll two students in CIS 3339. Enrolling the same pair again is rejected. Choose CIS 3339 under *Students in Course* and click **List Students** to see both students.
4. **Cascade:** delete a student or course and check that its enrollments disappear from the roster.
5. **Persistence:** stop the server (Ctrl+C), run `npm start` again, and refresh. The data is still there (check with `mongosh` → `use cis3339_homework1` → `db.students.find()`).
