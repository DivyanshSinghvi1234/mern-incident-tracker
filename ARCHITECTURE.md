# Codebase Walkthrough (How to Explain It)

This document explains how every part of the **Light Incident & Runbook Tracker** works so you can walk through it clearly in a technical review.

---

## 1. End-to-End Request Flow

When a user interacts with the app (e.g., creates or resolves an incident):

1. **React UI** ([Dashboard.jsx](client/src/pages/Dashboard.jsx) / [IncidentModal.jsx](client/src/components/IncidentModal.jsx)) validates inputs locally and calls a function from [useIncidents.js](client/src/hooks/useIncidents.js).
2. **API Service** ([api.js](client/src/services/api.js)) sends an HTTP request via Axios to `VITE_API_BASE_URL` (e.g., `POST /api/incidents`).
3. **Express Router** ([incidentRoutes.js](server/routes/incidentRoutes.js)) matches the route and runs `validateIncident` middleware first.
4. **Validation Middleware** ([validateIncident.js](server/middleware/validateIncident.js)) checks the request body with **Zod** and returns `400` with field-level errors if invalid.
5. **Controller** ([incidentController.js](server/controllers/incidentController.js)) executes the business logic (filtering, status rules, summary counts) using the Mongoose model.
6. **MongoDB / Mongoose** ([Incident.js](server/models/Incident.js)) persists or queries the document and returns JSON.
7. **Error Handler** ([errorHandler.js](server/middleware/errorHandler.js)) catches any thrown error (invalid MongoDB ID, validation error, 404, or 500) and returns a consistent `{ message }` JSON response.
8. **UI Refresh & Feedback**: `useIncidents` reloads both the incident list and summary cards, then displays a [Toast](client/src/components/Toast.jsx) notification.

---

## 2. Backend Files (`server/`)

| File | Responsibility |
| :--- | :--- |
| `server.js` | Entry point. Loads `.env`, enables `cors` and `express.json()`, mounts `/api/health` and `/api/incidents`, attaches `notFound` and `errorHandler`, and starts listening only after `connectDB()` succeeds. |
| `config/db.js` | Connects Mongoose to `MONGO_URI` and fails fast if `MONGO_URI` is missing. |
| `models/Incident.js` | Defines the `Incident` schema (`title`, `severity`, `status`, `serviceName`, `description`, `resolutionNotes`, `timestamps: true`) and a compound index `{ status: 1, severity: 1, createdAt: -1 }` for fast dashboard queries. |
| `middleware/validateIncident.js` | Uses Zod to validate `create` (all required fields) and `update` (at least one optional field). Also blocks creating an incident as `Resolved` without `resolutionNotes`. |
| `middleware/errorHandler.js` | Centralizes error formatting: converts Mongoose `CastError` (bad ObjectId) and `ValidationError` into clean `400` responses. |
| `controllers/incidentController.js` | Implements 6 handlers: `getIncidents` (regex search + filters), `getSummary` (`Promise.all` with `countDocuments`), `getIncidentById`, `createIncident`, `updateIncident` (enforces `resolutionNotes` when resolving), and `deleteIncident`. |
| `routes/incidentRoutes.js` | Maps REST routes. `/summary` is registered **before** `/:id` so Express does not treat `"summary"` as an `:id`. |

---

## 3. Frontend Files (`client/src/`)

| File | Responsibility |
| :--- | :--- |
| `services/api.js` | Single Axios instance configured with `VITE_API_BASE_URL` plus helper functions (`fetchIncidents`, `fetchSummary`, `createIncident`, `updateIncident`, `deleteIncident`) and `extractErrorMessage` to normalize backend errors. |
| `hooks/useIncidents.js` | Custom hook that owns `incidents`, `summary`, `filters`, `loading`, `saving`, and `toast` state. Uses a `200ms` debounce on filter/search changes before calling `fetchIncidents` and `fetchSummary` in parallel. |
| `pages/Dashboard.jsx` | Main container connecting `useIncidents` to the UI components, modal state (`create` vs `edit`), and quick status changes. |
| `components/SummaryCards.jsx` | Renders the 3 KPI cards (`Total Open`, `Critical Open`, `Resolved`). |
| `components/FilterBar.jsx` | Controlled inputs for keyword search, status dropdown, and severity dropdown. |
| `components/IncidentTable.jsx` | Renders the incident table, severity badges, inline status dropdown, and `View / Edit` / `Delete` actions, plus loading and empty states. |
| `components/IncidentModal.jsx` | Reusable modal form for creating, viewing, and editing incidents + runbook notes, with client-side validation. |
| `components/Toast.jsx` | Auto-dismissing (3.5s) banner for API success and error messages. |

---

## 4. Key Design Decisions (Good Interview Talking Points)

- **Why Zod + Mongoose validation?** Zod catches malformed payloads at the HTTP boundary before touching the database, while Mongoose acts as a second safety net at the DB layer.
- **Why require `resolutionNotes` on `Resolved`?** Enforces the core product goal: teams should never close an incident without capturing what caused it and how it was fixed.
- **Why `Promise.all` + `countDocuments` for summary?** Simpler and easier to read/maintain than a complex `$facet` aggregation pipeline, while still running the 3 counts concurrently in MongoDB.
- **Why no Redux or React Router?** A single-view dashboard with a modal only needs local state + one custom hook (`useIncidents`), avoiding unnecessary boilerplate.
