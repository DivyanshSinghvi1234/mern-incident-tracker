# Light Incident & Runbook Tracker

**Repository:** https://github.com/DivyanshSinghvi1234/mern-incident-tracker

A minimal MERN stack application for engineering and DevOps teams to log production incidents, track status transitions, and document root-cause & resolution runbook notes in one place.

---

## Core Features
- **Incident & Runbook CRUD:** Create, view, update, and delete incidents with `title`, `severity` (`Low`, `Medium`, `High`, `Critical`), `status` (`Open`, `Investigating`, `Resolved`), `serviceName`, `description`, and `resolutionNotes`.
- **Dashboard Summary Cards:** Live counts for **Total Open**, **Critical Open**, and **Resolved** incidents calculated directly from MongoDB.
- **Filter & Search:** Filter incidents by status or severity, and search across titles, services, descriptions, and runbook notes.
- **Validation & Status Rules:** Zod request validation on the backend, client-side form checks, and a rule requiring `resolutionNotes` before marking an incident as `Resolved`.

---

## Tech Stack & Architecture
- **Backend:** Node.js, Express.js, MongoDB + Mongoose, Zod, CORS, dotenv
  - `server/config/db.js` — MongoDB connection
  - `server/models/Incident.js` — Mongoose schema & compound index
  - `server/middleware/validateIncident.js` — Zod schema validation
  - `server/middleware/errorHandler.js` — Centralized error & Mongoose error handling
  - `server/controllers/incidentController.js` — CRUD, search/filter, summary queries
  - `server/routes/incidentRoutes.js` — REST endpoints (`/api/incidents`, `/api/incidents/summary`)
- **Frontend:** React (Vite), Axios, plain CSS
  - `client/src/services/api.js` — Centralized Axios client & error parser
  - `client/src/hooks/useIncidents.js` — Data fetching, filtering, and CRUD state
  - `client/src/pages/Dashboard.jsx` — Single-view dashboard
  - `client/src/components/` — `SummaryCards`, `FilterBar`, `IncidentTable`, `IncidentModal`, `Toast`

---

## Setup & Run Instructions

### Prerequisites
- Node.js (v18+)
- MongoDB running locally (or a MongoDB Atlas connection string)

### 1. Backend Setup
```bash
cd server
cp .env.example .env
# Edit .env if using a custom MONGO_URI or PORT
npm install
npm run dev
```
Server starts on `http://localhost:5000` (health check: `GET /api/health`).

### 2. Frontend Setup
```bash
cd client
cp .env.example .env
npm install
npm run dev
```
Client starts on `http://localhost:5173`.

---

## API Verification (curl)

```bash
# 1. Health check
curl http://localhost:5000/api/health

# 2. Create an incident
curl -X POST http://localhost:5000/api/incidents \
  -H "Content-Type: application/json" \
  -d '{"title":"Auth 502 spike","serviceName":"auth-api","severity":"Critical","status":"Open","description":"502 errors on /login after deploy"}'

# 3. Get all incidents (with optional filters)
curl "http://localhost:5000/api/incidents?status=Open&severity=Critical"

# 4. Get dashboard summary
curl http://localhost:5000/api/incidents/summary

# 5. Resolve an incident (replace <ID>)
curl -X PATCH http://localhost:5000/api/incidents/<ID> \
  -H "Content-Type: application/json" \
  -d '{"status":"Resolved","resolutionNotes":"Rolled back auth-api v2.4.1 and restarted pods."}'

# 6. Delete an incident (replace <ID>)
curl -X DELETE http://localhost:5000/api/incidents/<ID>
```

---

## Screenshots

![Incident & Runbook Tracker Dashboard](docs/dashboard-screenshot.jpg)

---

## Manual Test Cases & Known Limitations

### Manual Test Cases
1. **Create Incident:** Submit with empty fields → inline validation errors shown; submit valid data → appears in table and increments `Total Open` (and `Critical Open` if Critical).
2. **Search & Filter:** Filter by `Severity: Critical` or search by `serviceName` → table updates dynamically.
3. **Resolve Rule:** Attempt to switch status to `Resolved` without `resolutionNotes` → modal prompts for notes and backend rejects empty notes with HTTP `400`.
4. **Edit & Delete:** Update `resolutionNotes` and save → `Has runbook notes` badge appears; delete incident → removes from MongoDB and updates summary cards.

### Known Limitations
- No user authentication or role-based access control (kept out of scope for simplicity).
- Search uses MongoDB case-insensitive regex rather than full-text scoring, which is sufficient for small-to-medium datasets.
- No pagination on the incident list (all matching records are returned).

---

## Code0 AI Extension Usage

During this assessment, I used the **CodeZero AI IDE (`frigga.code0`)** extension inside VS Code to index my repository, plan changes safely, and trace data flow across the MERN stack.

### 1. Repository Setup & Codebase Indexing
- **Activity:** Added the project repository to CodeZero via the Files view (`+`) and waited for local indexing to complete so the extension had full awareness of both `server/` and `client/` directories.
- **How Code0 helped:** Allowed me to query my codebase directly without manually pasting files or grepping across folders, making it easy to verify where routes, controllers, and React components connected.
- **What I independently verified:** Confirmed the indexing status completed cleanly and checked that `.env` and `node_modules/` remained excluded from Git tracking.
- **Final outcome:** Established a clean, context-aware workspace where CodeZero could accurately reference committed code alongside my uncommitted working tree changes.

### 2. Planning Backend API Architecture & Validation (Planned Mode)
- **Activity:** Used CodeZero's **Planned mode** to outline the Express route structure, Mongoose schema fields, and centralized error-handling middleware before generating or modifying any repository files.
- **How Code0 helped:** Kept write access isolated until I reviewed and approved the implementation plan, helping me think through edge cases (missing required fields, invalid MongoDB ObjectIDs, and empty states) upfront.
- **What I independently verified:** Tested every API endpoint manually using `curl`—including malformed payloads and nonexistent IDs—to ensure proper HTTP status codes (`400`, `404`, `500`) and consistent JSON error responses.
- **Final outcome:** Shipped a clean, maintainable backend split into `config/`, `models/`, `controllers/`, `routes/`, and `middleware/` with reliable input validation.

### 3. Cross-Layer Feature Tracing (Frontend ↔ Backend)
- **Activity:** Used CodeZero's feature-tracing and chat tools to trace the full lifecycle of an incident from the React form submission through Axios, Express validation, Mongoose persistence, and UI state updates.
- **How Code0 helped:** Quickly mapped the dependency path across `client/src/services/api.js`, `server/controllers/incidentController.js`, and `server/models/Incident.js`, highlighting a mismatch in filter query parameters and error message extraction.
- **What I independently verified:** Reproduced the flow in the browser DevTools Network tab, inspected the actual request/response payloads, and confirmed the fix refreshed both the incident table and summary dashboard counts accurately.
- **Final outcome:** Eliminated silent UI state bugs and ensured consistent data contracts between the frontend and backend.

### 4. Debugging & Edge-Case Hardening
- **Activity:** Consulted CodeZero while troubleshooting CORS configuration between Vite (`5173`) and Express (`5000`) and empty `resolutionNotes` handling when transitioning an incident to `Resolved`.
- **How Code0 helped:** Pinpointed the exact `file:line` references involved and suggested a scoped fix without altering unrelated components or over-engineering the solution.
- **What I independently verified:** Ran through the main user workflows end-to-end (create, filter, search, edit status, delete, and page reload persistence) to confirm MongoDB updates survived refreshes with zero console errors.
- **Final outcome:** Stabilized the core CRUD workflows and improved user-facing validation and error messages.

### 5. Git Review & Commit History Verification
- **Activity:** Used CodeZero's built-in commit graph and diff/blame view before pushing to GitHub to review uncommitted changes across both backend and frontend.
- **How Code0 helped:** Made it easy to inspect staged changes in one place and separate backend, frontend, and documentation commits cleanly.
- **What I independently verified:** Audited the final diff for any leftover `console.log` statements, hardcoded secrets, or unnecessary files before running `git push` to the public repository.
- **Final outcome:** Produced a clean, readable commit history and a self-contained repository ready for review.
