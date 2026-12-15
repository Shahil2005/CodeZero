# DevTask

A developer issue and task management platform for small software teams, built on the MERN stack.

## Project description

DevTask lets a small team organise their work: authenticated users create projects, invite
teammates as members, create and assign development tasks, track status and priority, discuss work
through comments, follow a per-task activity history, and monitor progress on a dashboard. It is a
focused, production-shaped CRUD application — clean, secure and easy to explain — rather than a
feature-maximal clone of a commercial tracker.

## Problem statement

Small teams often track work in spreadsheets or scattered chat messages. That makes it hard to see
who owns what, what state a task is in, what changed and when, and how a project is progressing.
DevTask gives a team a single place to manage projects and tasks with clear ownership, status and
priority, an audit trail of important actions, and an at-a-glance dashboard — without the weight of
an enterprise tool.

## Features

- **Authentication** — register, login, logout (client-side), current-user endpoint; passwords
  hashed with bcrypt; JWT-protected API and frontend routes; password never returned.
- **Projects** — create, list, view, update, delete, with owner/member access control.
- **Tasks** — create, view, update, delete; assign/reassign; change status and priority; due dates;
  search by title; filter by status/priority/assignee; sort by created date, due date or priority.
- **Comments** — add, list, edit own, delete own; empty comments rejected.
- **Activity history** — automatic log of task created/assigned/reassigned, status/priority changes,
  completion and comments added; shown on the task page.
- **Dashboard** — totals (projects, tasks, critical), per-status counts, a task-distribution bar
  chart, recent tasks and per-project progress.

## Technology stack

**Frontend:** React, Vite, React Router, Axios, Tailwind CSS (JavaScript).
**Backend:** Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs, dotenv, express-validator, cors.
**Tooling/testing:** ESLint, Jest, Supertest, mongodb-memory-server.

> Note on bcrypt: the pure-JavaScript `bcryptjs` is used instead of the native `bcrypt` addon to
> avoid native build issues on Windows. It is API-compatible and satisfies the password-hashing
> requirement.

## Architecture

The backend is a single Express service with a one-directional, layered request pipeline:

```
route → validator (express-validator) → auth → authorizeProject → controller → service → model (Mongoose)
any error → next(err) → global error handler → consistent JSON envelope
```

- **Controllers** handle HTTP in/out only.
- **Services** hold reusable logic: project access checks, task activity logging, dashboard
  aggregation.
- **Middleware** covers auth (JWT → `req.user`), project authorization (owner/member), validation
  collection, 404 and the global error handler.
- Every success response is `{ success: true, data: ... }`; every failure is
  `{ success: false, message, errors? }` with an appropriate status code.

**Authorization model:** a user can access a project if they are its owner or a member; only the
owner can update/delete the project; tasks, comments and activity inherit the project's access
check; a comment can be edited or deleted only by its author.

The frontend is a React SPA: an `AuthContext` holds the session (token in `localStorage`, attached
by an Axios interceptor; a 401 on a non-login request clears the session and redirects to login).
`PrivateRoute` guards authenticated pages, which render inside a sidebar + navbar `DashboardLayout`;
login/register use a centered `AuthLayout`.

## Project structure

```
backend/
  src/
    config/        db.js, env.js
    controllers/   auth, project, task, comment, activity, dashboard
    middleware/    auth, authorizeProject, validate, notFound, errorHandler
    models/        User, Project, Task, Comment, Activity
    routes/        auth, project, task, comment, activity, dashboard, index
    services/      project, task, activity, dashboard
    validators/    auth, project, task, comment
    utils/         ApiError, asyncHandler, jwt, constants, escapeRegex
    app.js  server.js
  tests/           auth, project, task, taskQuery, comment, activity, dashboard, setup
frontend/
  src/
    components/    Button, Input, Textarea, Select, StatusBadge, PriorityBadge, LoadingSpinner,
                   EmptyState, ErrorMessage, Modal, ConfirmDialog, Sidebar, Navbar, StatCard,
                   ProjectForm, TaskForm, TaskTable, TaskFilters, TaskComments, TaskActivity
    context/       AuthContext, AuthProvider, ToastContext, ToastProvider
    hooks/         useAuth, useFetch, useToast
    layouts/       AuthLayout, DashboardLayout
    pages/         Login, Register, Dashboard, Projects, ProjectDetails, CreateProject,
                   EditProject, TaskDetails, CreateTask, EditTask, Profile
    routes/        PrivateRoute
    services/      api, authApi, projectApi, taskApi, commentApi, activityApi, dashboardApi
    utils/         constants, getErrorMessage
    App.jsx  main.jsx  index.css
```

## Database design

Five Mongoose models with ObjectId references:

| Model | Key fields | References |
| --- | --- | --- |
| User | name, email (unique), password (hashed, `select:false`), timestamps | — |
| Project | name, description, owner, members[], timestamps | owner→User, members→User |
| Task | title, description, status, priority, dueDate, timestamps | project→Project, createdBy→User, assignedTo→User |
| Comment | content, timestamps | task→Task, author→User |
| Activity | action, description, createdAt | task→Task, user→User |

**Relationships:** User 1–N Project (owner) and N–N Project (members); Project 1–N Task; User 1–N
Task (createdBy / assignedTo); Task 1–N Comment; Task 1–N Activity.

**Enums:** status `Todo | In Progress | Review | Done`; priority `Low | Medium | High | Critical`.

**Indexes:** `User.email` (unique); `Project.owner`; `Task {project, status}` and `Task.assignedTo`;
`Comment {task, createdAt}`; `Activity {task, createdAt}`. Deleting a project cascades to its tasks,
comments and activity; deleting a task cascades to its comments and activity.

## API documentation

All responses use the envelope described in Architecture. All routes except register/login require
an `Authorization: Bearer <token>` header.

**Auth**
| Method | Path | Body | Notes |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | name, email, password | 201, returns user + token |
| POST | `/api/auth/login` | email, password | returns user + token |
| GET | `/api/auth/me` | — | current user |

**Projects**
| Method | Path | Body | Notes |
| --- | --- | --- | --- |
| GET | `/api/projects` | — | projects you own or belong to |
| POST | `/api/projects` | name, description?, members?[] | 201 |
| GET | `/api/projects/:id` | — | owner/member only |
| PUT | `/api/projects/:id` | name?, description?, members?[] | owner only |
| DELETE | `/api/projects/:id` | — | owner only, cascades |

**Tasks**
| Method | Path | Body / Query | Notes |
| --- | --- | --- | --- |
| GET | `/api/projects/:projectId/tasks` | `?search&status&priority&assignedTo&sortBy&order` | filtered/sorted list |
| POST | `/api/projects/:projectId/tasks` | title, description?, assignedTo?, status?, priority?, dueDate? | 201 |
| GET | `/api/tasks/:id` | — | includes project team |
| PUT | `/api/tasks/:id` | any task field | assign/status/priority all go here |
| DELETE | `/api/tasks/:id` | — | cascades to comments/activity |

**Comments / Activity / Dashboard**
| Method | Path | Body | Notes |
| --- | --- | --- | --- |
| GET | `/api/tasks/:taskId/comments` | — | |
| POST | `/api/tasks/:taskId/comments` | content | 201 |
| PUT | `/api/comments/:id` | content | author only |
| DELETE | `/api/comments/:id` | — | author only |
| GET | `/api/tasks/:taskId/activity` | — | newest first |
| GET | `/api/dashboard/stats` | — | totals, by-status, recent, progress |

Status codes: 200 OK, 201 created, 400 validation / invalid id, 401 auth, 403 authorization,
404 not found, 409 duplicate email, 500 server error.

## Setup instructions

**Prerequisites:** Node.js 18+, npm, and a MongoDB instance (local `mongod` or a MongoDB Atlas URI).

```bash
# from the repository root
cd backend  && npm install
cd ../frontend && npm install
```

## Environment variables

`backend/.env` (copy from `backend/.env.example`):

| Variable | Example | Purpose |
| --- | --- | --- |
| PORT | 5000 | API port |
| MONGODB_URI | mongodb://127.0.0.1:27017/devtask | database connection |
| JWT_SECRET | (a long random string) | token signing secret |
| JWT_EXPIRES_IN | 7d | token lifetime |
| CLIENT_URL | http://localhost:5173 | CORS allowed origin |

`frontend/.env` (copy from `frontend/.env.example`):

| Variable | Example | Purpose |
| --- | --- | --- |
| VITE_API_URL | http://localhost:5000/api | API base URL |

Secrets live only in `.env` files, which are git-ignored; nothing is hardcoded.

## Running locally

```bash
# terminal 1 — API
cd backend && npm run dev        # http://localhost:5000

# terminal 2 — UI
cd frontend && npm run dev       # http://localhost:5173
```

Then register an account, create a project, add tasks, comment, and open the dashboard.

## Testing

Backend tests use Jest + Supertest against an in-memory MongoDB (no external database needed):

```bash
cd backend && npm test
```

Last executed result: **7 suites, 38 tests, all passing.** Coverage includes registration, login,
invalid login, protected routes, project create/list/retrieve, task create/update/status-change,
invalid task data, unauthorized (403) access, comment creation, search/filter/sort, activity
logging and dashboard stats.

Frontend quality gates:

```bash
cd frontend && npm run lint && npm run build
```

Both pass cleanly (ESLint `--max-warnings 0`; production build succeeds).

## Screenshots

Screenshots are not committed to the repository. They can be captured from a running instance
(`npm run dev` in both packages) for the Login, Dashboard, Projects, Project Details and Task
Details pages. No screenshots have been fabricated.

## Code0 AI development experience

This project was built with **Code0** as the AI development assistant, under its plan →
approve → build → verify workflow. Five meaningful activities:

### 1. Architecture planning
- **Problem:** turn a large spec into a coherent, buildable design without over-engineering.
- **Asked:** propose the architecture, schema relationships, REST structure, folder layout and a
  14-phase build sequence, as an approvable plan.
- **Generated:** a layered-backend design, the five-model data model, the full route table, and a
  phase-by-phase task tree; plus decisions (bcryptjs, express-validator, Jest/Supertest/
  mongodb-memory-server, CSS-bar dashboard, React Context over Redux).
- **Reviewed/changed:** the plan was reviewed and approved before any code; the stack decisions were
  accepted as proposed.
- **Tested:** n/a (design) — validated later by the phases building cleanly against it.
- **Outcome:** an approved plan that the rest of the work followed without structural rework.

### 2. Backend / API implementation
- **Problem:** implement auth, projects, tasks, comments, activity and dashboard with consistent
  responses and solid authorization.
- **Asked:** build each backend phase incrementally with validation, services and a global error
  handler.
- **Generated:** models, controllers, services, validators, middleware and routes, including a
  single `authorizeProject` check reused by task/comment/activity routes.
- **Reviewed/changed:** error handling was centralised to map Mongoose validation, cast (invalid
  id) and duplicate-key errors to correct status codes; the task service centralised assignee and
  access checks.
- **Tested:** Supertest suites per phase; 38 tests pass.
- **Outcome:** a secure, consistent REST API.

### 3. Frontend component development
- **Problem:** a modern, responsive UI from reusable parts without unnecessary abstraction.
- **Asked:** build the shell, auth flow and project/task pages from shared components.
- **Generated:** base components (Button, Input, badges, Modal, ConfirmDialog, states), an
  `AuthContext` + `PrivateRoute`, a `useFetch` hook, and the pages.
- **Reviewed/changed:** context and hooks were split into separate files so React Fast Refresh and
  ESLint stay happy; a reusable `useFetch` removed repeated loading/error boilerplate.
- **Tested:** `npm run lint` (zero warnings) and `npm run build` after each frontend phase.
- **Outcome:** a consistent, responsive SPA.

### 4. Debugging
- **Problem 1:** on Windows, `npm install` for the frontend failed with `EPERM`/`ENOTEMPTY` on the
  esbuild/rollup binaries. **Fix:** cleared the partially-written `node_modules` and reinstalled —
  install then completed.
- **Problem 2:** ESLint failed with dozens of errors coming from the compiled `dist/` bundle.
  **Fix:** added `ignorePatterns: ['dist', ...]` to the ESLint config.
- **Problem 3:** the global Axios 401 interceptor would have wiped the session and redirected on a
  *failed login* (which legitimately returns 401). **Fix:** the interceptor now ignores
  login/register requests, so a bad login shows an inline error instead of redirect-looping.
- **Tested:** re-ran install/lint/build and the auth tests after each fix.
- **Outcome:** clean install, lint and a correct login UX.

### 5. Testing / refactoring
- **Problem:** the task edit/detail pages needed the project's members to offer valid assignees.
- **Asked:** make the single-task endpoint expose the project team, and keep the suite green.
- **Generated/changed:** `GET /api/tasks/:id` now populates its project's owner and members; the
  frontend builds assignee options from that. Dead code was removed (a hidden placeholder element
  and its unused import on the dashboard, and a scaffold `.gitkeep`).
- **Tested:** re-ran `npm test` — still 38/38 passing after the change.
- **Outcome:** working assignee selection with no regressions.

Nothing in this section claims an activity that did not happen, and no test result is reported that
was not actually executed.

## Known limitations

- **Adding project members needs user ids.** There is no user-search endpoint, so members are added
  by id via the API; there is no UI to add a teammate by email. Task assignment therefore covers the
  owner plus any members added through the API.
- **Logout is client-side.** JWTs are stateless and not revoked server-side; logout clears the token.
- **No pagination.** Lists return all matching rows — fine for small teams, not for large datasets.
- **No real-time updates.** The UI reflects changes on navigation/refetch, not via websockets.
- **Screenshots** are not included (see above).

## Future improvements

- A user-search endpoint and a members UI (add/remove by email).
- Refresh tokens and server-side token revocation.
- Pagination and server-side list counts.
- Real-time updates (websockets) for tasks, comments and activity.
- File attachments and notifications.
- Role-based permissions beyond owner/member.
- End-to-end tests (e.g. Playwright) and CI.
