# DevTask

A developer issue and task management platform for small software teams, built on the **MERN
stack** (MongoDB, Express.js, React.js, Node.js).

![Dashboard](docs/screenshots/02-dashboard.png)

## Table of contents

1. [Project description](#project-description)
2. [Problem statement](#problem-statement)
3. [Features](#features)
4. [User workflows](#user-workflows)
5. [Screenshots](#screenshots)
6. [Technology stack](#technology-stack)
7. [Architecture](#architecture)
8. [Project structure](#project-structure)
9. [Database design](#database-design)
10. [API documentation](#api-documentation)
11. [Validation and error handling](#validation-and-error-handling)
12. [Setup and installation](#setup-and-installation)
13. [Running the application](#running-the-application)
14. [Testing and debugging](#testing-and-debugging)
15. [AI development experience: Code0](#ai-development-experience-code0)
16. [Design decisions](#design-decisions)
17. [Known limitations](#known-limitations)
18. [Future improvements](#future-improvements)

## Project description

DevTask lets a small team organise its work. Users sign in and create projects, then add
teammates by email. Inside a project they create and assign tasks and track status, priority and
due dates. They discuss each task in comments, follow its activity history, and see progress on a
dashboard.

The goal was a focused, production-shaped full-stack application that is clean, secure, tested
and easy to explain, not a feature-maximal copy of a commercial tracker.

## Problem statement

Small teams often track work in spreadsheets or scattered chat messages. That makes it hard to
see:

- **who owns what**: tasks have no clear assignee;
- **what state a task is in**: "is this done or still in review?";
- **what changed and when**: there is no history;
- **how a project is progressing**: there is no overview.

DevTask gives the team one place to manage projects and tasks. Every task has an owner, a status
and a priority, important actions leave an audit trail, and a dashboard shows progress at a
glance. It does this without the weight of an enterprise tool.

## Features

| Area | What it does |
| --- | --- |
| **Authentication** | Register, log in, log out, and a current-user endpoint. Passwords are hashed with bcrypt and never returned. The API and frontend routes are protected with JWT. |
| **Projects** | Create, list, view, update and delete projects, with owner/member access control. |
| **Team members** | The owner adds or removes teammates by entering their email addresses. Unknown emails are rejected with a clear message. |
| **Tasks** | Create, view, update and delete tasks. Assign and reassign them, and change status (`Todo → In Progress → Review → Done`), priority (`Low … Critical`) and due date. |
| **Search, filter and sort** | Search by title. Filter by status, priority or assignee. Sort by created date, due date or priority, ascending or descending. |
| **Comments** | Add and list comments on a task. Authors can edit or delete their own. Empty comments are rejected. |
| **Activity history** | Logged automatically: task created, assigned or reassigned, status or priority changed, completed, comment added. Shown on the task page, newest first. |
| **Dashboard** | Totals (projects, tasks, critical tasks), counts per status, a task-distribution chart, recent tasks, and progress per project. |
| **UX** | Responsive layout, loading, empty and error states, toast notifications, and confirm dialogs before deleting. |

## User workflows

1. **Onboard.** Register, which signs you in. Create a project and add teammates by email.
2. **Plan work.** Open the project and create tasks with a priority, assignee and due date.
3. **Execute.** Change a task's status or priority, or reassign it, from the task page. Every
   change appears in the activity log.
4. **Collaborate.** Discuss the task in comments; authors can edit or delete their own.
5. **Track.** Use search, filters and sorting on the project page to find work, and the dashboard
   to see overall progress.

## Screenshots

These are real captures of the running application, seeded with demo data through the API.

| Login | Dashboard |
| --- | --- |
| ![Login](docs/screenshots/01-login.png) | ![Dashboard](docs/screenshots/02-dashboard.png) |

| Projects | Project details (team, filters, task table) |
| --- | --- |
| ![Projects](docs/screenshots/03-projects.png) | ![Project details](docs/screenshots/04-project-details.png) |

| Task details (status, comments, activity) | Edit project (team members by email) |
| --- | --- |
| ![Task details](docs/screenshots/05-task-details.png) | ![Edit project](docs/screenshots/06-edit-project-members.png) |

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite, React Router, Axios, Tailwind CSS |
| Backend | Node.js, Express, Mongoose, JSON Web Tokens, bcryptjs, express-validator, cors, dotenv |
| Database | MongoDB (local `mongod` or MongoDB Atlas) |
| Testing and quality | Jest, Supertest, mongodb-memory-server, ESLint |
| AI tooling | Code0 VS Code extension |

> **Note on bcrypt.** The project uses the pure-JavaScript `bcryptjs` instead of the native
> `bcrypt` addon, to avoid native build problems on Windows. It has the same API and meets the
> password-hashing requirement.

## Architecture

```
┌──────────────────────────┐     HTTPS / JSON      ┌───────────────────────────────────────┐     Mongoose     ┌───────────┐
│  React SPA (Vite)        │  ───────────────────▶ │  Express API                          │ ───────────────▶ │  MongoDB  │
│  pages → hooks → Axios   │  Bearer JWT header    │  routes → validators → auth →         │                  │           │
│  AuthContext, Toasts     │ ◀───────────────────  │  authorizeProject → controllers →     │ ◀─────────────── │           │
└──────────────────────────┘  {success,data|msg}   │  services → models                    │                  └───────────┘
                                                   └───────────────────────────────────────┘
```

**Backend.** The backend is a single Express service, and each request passes through the same
layers in one direction:

```
route → validator (express-validator) → auth → authorizeProject → controller → service → model
any error → next(err) → global error handler → consistent JSON envelope
```

- **Controllers** only translate HTTP: they read the request and send the response.
- **Services** hold reusable logic: project access checks, resolving member emails, logging task
  activity, and aggregating dashboard data.
- **Middleware** handles auth (JWT → `req.user`), project authorization (owner or member),
  collecting validation errors, 404s, and the global error handler.
- Every success response is `{ success: true, data: ... }`. Every failure is
  `{ success: false, message, errors? }` with an appropriate status code.

**Authorization model.** A user can access a project if they are its owner or a member. Only the
owner can update or delete the project or change its members. Tasks, comments and activity reuse
the project's access check. Only a comment's author can edit or delete it.

**Frontend.** The frontend is a React single-page app. An `AuthContext` holds the session: the
token is stored in `localStorage` and an Axios interceptor attaches it to every request. A 401 on
any request other than login or register clears the session and redirects to the login page.
`PrivateRoute` guards the authenticated pages, which render inside a `DashboardLayout` with a
sidebar and navbar. A reusable `useFetch` hook manages loading and error state for each page.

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
docs/screenshots/  application screenshots used in this README
```

## Database design

There are five Mongoose models, linked by ObjectId references:

| Model | Key fields | References |
| --- | --- | --- |
| User | name, email (unique, lowercase), password (hashed, `select:false`), timestamps | — |
| Project | name, description, owner, members[], timestamps | owner→User, members→User |
| Task | title, description, status, priority, dueDate, timestamps | project→Project, createdBy→User, assignedTo→User |
| Comment | content, timestamps | task→Task, author→User |
| Activity | action, description, createdAt | task→Task, user→User |

**Relationships:**

- User 1–N Project (as owner), and User N–N Project (as member).
- Project 1–N Task.
- User 1–N Task, through both createdBy and assignedTo.
- Task 1–N Comment, and Task 1–N Activity.

**Enums.** Status is one of `Todo | In Progress | Review | Done`. Priority is one of
`Low | Medium | High | Critical`.

**Indexes:**

- `User.email` (unique)
- `Project.owner`
- `Task {project, status}` and `Task.assignedTo`
- `Comment {task, createdAt}`
- `Activity {task, createdAt}`

**Cascading deletes.** Deleting a project also deletes its tasks and their comments and activity.
Deleting a task deletes its comments and activity.

## API documentation

All responses use the envelope described under [Architecture](#architecture). Every route except
register and login needs an `Authorization: Bearer <token>` header.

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
| POST | `/api/projects` | name, description?, memberEmails?[] | 201 |
| GET | `/api/projects/:id` | — | owner/member only |
| PUT | `/api/projects/:id` | name?, description?, memberEmails?[] | owner only; `memberEmails` replaces the member list |
| DELETE | `/api/projects/:id` | — | owner only, cascades |

`memberEmails` is matched case-insensitively, and duplicates and the owner's own email are
ignored. If any email is not registered, the request fails with 400 and the message names the
unknown emails. For API clients, a raw `members` array of user ids is still accepted.

**Tasks**
| Method | Path | Body / Query | Notes |
| --- | --- | --- | --- |
| GET | `/api/projects/:projectId/tasks` | `?search&status&priority&assignedTo&sortBy&order` | filtered/sorted list |
| POST | `/api/projects/:projectId/tasks` | title, description?, assignedTo?, status?, priority?, dueDate? | 201 |
| GET | `/api/tasks/:id` | — | includes the project team (for assignee options) |
| PUT | `/api/tasks/:id` | any task field | assign/status/priority all go here; activity is logged |
| DELETE | `/api/tasks/:id` | — | cascades to comments/activity |

**Comments, activity and dashboard**
| Method | Path | Body | Notes |
| --- | --- | --- | --- |
| GET | `/api/tasks/:taskId/comments` | — | |
| POST | `/api/tasks/:taskId/comments` | content | 201 |
| PUT | `/api/comments/:id` | content | author only |
| DELETE | `/api/comments/:id` | — | author only |
| GET | `/api/tasks/:taskId/activity` | — | newest first |
| GET | `/api/dashboard/stats` | — | totals, by-status, recent, progress |
| GET | `/api/health` | — | liveness check |

## Validation and error handling

- **Request validation.** Every write endpoint has an `express-validator` chain covering required
  fields, emails, enums, ISO dates and ObjectIds. A shared `validate` middleware collects the
  failures into `{ success: false, message, errors: [{ field, message }] }` with status 400.
- **Database errors.** The global error handler converts Mongoose errors into the right status
  codes:

  | Error | Response |
  | --- | --- |
  | `ValidationError` | 400 |
  | `CastError` (malformed id) | 400 |
  | Duplicate key (an email already registered) | 409 |
  | Anything else | 500, with no stack trace sent to the client |

- **Domain errors.** Services throw `ApiError(status, message)`, for example 403 "Only the project
  owner can perform this action" or 400 "No registered user with email: …".
- **Async safety.** Every controller is wrapped in `asyncHandler`, so a rejected promise always
  reaches the error handler instead of crashing the process.
- **Frontend.** Forms validate input before sending it. API errors are turned into readable
  messages by `getErrorMessage` and shown inline or as toasts. Each page has loading, empty and
  error states.

**Status codes used:**

| Code | Meaning |
| --- | --- |
| 200 | OK |
| 201 | Created |
| 400 | Validation error or invalid id |
| 401 | Not authenticated |
| 403 | Not authorized |
| 404 | Not found |
| 409 | Duplicate email |
| 500 | Server error |

## Setup and installation

**Prerequisites:** Node.js 18 or later, npm, and a MongoDB instance (a local `mongod` or a MongoDB
Atlas connection string).

```bash
git clone <this-repo-url> devtask && cd devtask

cd backend  && npm install && cp .env.example .env
cd ../frontend && npm install && cp .env.example .env
```

### Environment variables

`backend/.env`:

| Variable | Example | Purpose |
| --- | --- | --- |
| PORT | 5000 | API port |
| MONGODB_URI | mongodb://127.0.0.1:27017/devtask | database connection |
| JWT_SECRET | (a long random string) | token signing secret |
| JWT_EXPIRES_IN | 7d | token lifetime |
| CLIENT_URL | http://localhost:5173 | allowed CORS origin; must match the URL the frontend runs on |

`frontend/.env`:

| Variable | Example | Purpose |
| --- | --- | --- |
| VITE_API_URL | http://localhost:5000/api | API base URL |

Secrets live only in `.env` files, which git ignores. Nothing is hardcoded.

## Running the application

```bash
# terminal 1: API
cd backend && npm run dev        # http://localhost:5000  (npm start for production)

# terminal 2: UI
cd frontend && npm run dev       # http://localhost:5173
```

Open http://localhost:5173 and try this quick tour:

1. Register two accounts, the second in a private window.
2. With the first account, create a project and enter the second account's email under
   **Team members**.
3. Add a few tasks with different priorities, assignees and due dates.
4. Open a task and change its status, add a comment, and watch the **Activity** panel update.
5. Log in as the second account: the project is visible and its tasks can be worked on.
6. Open the **Dashboard** to see the totals and progress.

**Production build of the frontend:** `cd frontend && npm run build && npm run preview`.

## Testing and debugging

### Automated tests (backend)

The backend tests use Jest and Supertest against an in-memory MongoDB, so no external database is
needed:

```bash
cd backend && npm test
```

**Last run: 7 suites, 41 tests, all passing.**

| Suite | What it verifies |
| --- | --- |
| `auth` | Registration, duplicate email (409), login, invalid credentials (401), `/me` with and without a token, password never returned |
| `project` | Create and list, name required, non-member blocked (403), member can read but not update, invalid id (400), members added and removed by email, unknown or malformed email rejected (400) |
| `task` | Create, title required, invalid status (400), status and priority update, assign to a member, assigning a non-member rejected (400), outsider cannot read or create tasks (403) |
| `taskQuery` | Case-insensitive title search, filter by status, filter by priority, sort by priority (Critical first) |
| `comment` | Add and list, empty comment rejected (400), the author can edit and delete, another user cannot (403) |
| `activity` | Task creation, status change and completion, assignment and comment events are logged; a non-member cannot read activity (403) |
| `dashboard` | Totals, status breakdown and project progress; stats are scoped to the caller; authentication required (401) |

Each test checks both the HTTP status code and the response body, so it validates the API's
responses and the effect of the database operation behind them.

### Frontend quality gates

```bash
cd frontend && npm run lint && npm run build
```

Both pass cleanly. ESLint runs with `--max-warnings 0`, and the production build succeeds.

### Manual end-to-end check

The full workflow (register, then project, members, tasks, status changes, comments, activity
and dashboard) was exercised against the running app. The screenshots above come from that run.

### Bugs found and fixed

| Bug | Cause | Fix |
| --- | --- | --- |
| A failed login redirected back to `/login` and wiped the form, instead of showing an error | The global 401 interceptor treated the login endpoint's legitimate 401 as "session expired" | The interceptor now skips the login and register requests |
| ESLint reported dozens of errors after the first build | The compiled `dist/` bundle was being linted | Added `dist` to `ignorePatterns` |
| Frontend `npm install` failed on Windows with `EPERM` / `ENOTEMPTY` | esbuild and rollup binaries were partially written | Cleared `node_modules` and reinstalled |
| The task edit page could not offer valid assignees | `GET /api/tasks/:id` did not include the project team | Populated the project owner and members in that response |
| The UI could not load data ("blocked by CORS policy") when the frontend ran on a different port | `CLIENT_URL` did not match the frontend's origin | Documented that `CLIENT_URL` must match the frontend URL |

## AI development experience: Code0

This project was built with **Code0** as the AI development assistant, using its
*plan → approve → build → verify* workflow. Code0 produced an 18-task plan (recorded in
[`.code0/tasks/`](.code0/tasks/)). I approved the plan first, then each task was built and
verified in turn. The commit history follows the same phases.

How I worked with it: Code0 proposed and drafted, and I reviewed every change before accepting
it. I then ran the tests, lint and build myself, and tried the feature in the browser. Nothing
was merged that I could not explain.

The five development activities below are the ones that mattered most.

### 1. Application understanding and architecture planning

- **Task:** turn a broad brief into a coherent design that could be built in phases without
  over-engineering it.
- **How Code0 helped:** it proposed the layered backend, the five-model schema and its
  relationships, the full REST route table, the folder layout, and a phased task list. It also
  suggested stack choices: bcryptjs, express-validator, Jest + Supertest + mongodb-memory-server,
  a CSS-bar dashboard chart, and React Context rather than Redux.
- **What I verified independently:** I checked the schema against the user workflows to confirm
  every screen could get its data from one endpoint. I confirmed that owner/member authorization
  could be enforced in one middleware. I also agreed with the choice of Context over Redux,
  because the only global state is the session and toasts.
- **Outcome:** an approved plan that every later phase followed with no structural rework.

### 2. API creation and database integration

- **Task:** implement the auth, project, task, comment, activity and dashboard APIs with
  consistent responses and solid authorization.
- **How Code0 helped:** it generated models, validators, controllers, services and routes one
  phase at a time. This included a single `authorizeProject` middleware, reused by the task,
  comment and activity routes, and an aggregation pipeline for the dashboard.
- **What I verified independently:** I reviewed the error handler to confirm that Mongoose
  `ValidationError` and `CastError` map to 400 and duplicate keys to 409, instead of 500. I
  confirmed the password has `select: false` and is also removed in `toJSON`. I checked that
  cross-user access returns 403 (this is covered by the tests). I also reviewed the cascade-delete
  service in `services/project.js`.
- **Outcome:** a secure and consistent REST API.

### 3. Frontend component development

- **Task:** build a modern, responsive UI from reusable parts.
- **How Code0 helped:** it built the base components (Button, Input, badges, Modal, ConfirmDialog,
  and the loading, empty and error states), the `AuthContext` + `PrivateRoute` session handling,
  a reusable `useFetch` hook, and the pages.
- **What I verified independently:** I kept contexts and hooks in separate files so React Fast
  Refresh and ESLint stay clean. I confirmed that `useFetch` removes the repeated loading and error
  boilerplate without hiding errors. I clicked through each page in the browser, and ran lint and
  the build after each frontend phase.
- **Outcome:** a consistent, responsive single-page app. Lint passes with zero warnings and the
  build succeeds.

### 4. Debugging

- **Task:** fix the problems that came up during development.
- **How Code0 helped:** it diagnosed the redirect loop after a failed login. The cause was the
  global Axios 401 interceptor reacting to the login endpoint's own 401. Code0 proposed excluding
  the auth endpoints. It also identified that the lint failures came from `dist/`, and that the
  Windows `EPERM` install error came from half-written native binaries.
- **What I verified independently:** I reproduced each bug before applying the fix. After each
  fix I re-ran the install, lint, build and auth tests. I also confirmed that a wrong password now
  shows an inline error.
- **Outcome:** a clean install and build, and correct login behaviour.

### 5. Testing and refactoring

- **Task:** cover the major workflows with automated tests, and refactor where it was needed.
- **How Code0 helped:** it scaffolded the Jest/Supertest setup with an in-memory MongoDB, plus a
  `registerUser` helper, and wrote suites for every API area. During refactoring it changed
  `GET /api/tasks/:id` to include the project team, so the edit page can show valid assignees,
  and it removed dead code.
- **What I verified independently:** I read through each assertion to make sure it tests
  behaviour (status codes and response bodies), not implementation details. I re-ran the suite
  after every refactor.
- **Outcome:** a green test suite across 7 suites (now 41 tests), with no regressions.

**Takeaway:** Code0 was most useful for planning and for producing consistent boilerplate across
many files. My own review mattered most for security details (authorization, password handling,
error mapping) and for checking UX edge cases in the browser.

> **Disclosure.** A final polishing pass was done with a different assistant (Claude Code), not
> Code0. It covered adding team members by email (with 3 new tests), capturing the screenshots,
> restoring the `.env.example` files, and expanding this README. I reviewed those changes the same
> way: the tests, lint and build all pass.

## Design decisions

- **Layered backend.** Thin controllers and logic in services make access checks reusable and
  easy to test.
- **Authorization in one place.** `authorizeProject` loads the project once, checks membership and
  attaches it to `req.project`, so controllers never repeat that check.
- **Members by email, not by id.** People know their teammates' emails, not their ObjectIds. The
  API resolves the emails on the server and rejects unknown ones, instead of silently dropping
  them.
- **Activity logged in the service layer.** Logging happens wherever a task changes, so the audit
  trail cannot be bypassed from a different route.
- **In-memory MongoDB for tests.** Each test run is fast, isolated and repeatable, and needs no
  external setup.
- **No Redux.** The only global state is the session and toasts, so React Context is enough.

## Known limitations

- **Members must already be registered.** There are no email invitations. An unregistered email is
  rejected, and the person has to sign up first.
- **Logout only happens in the browser.** JWTs are stateless and are not revoked on the server;
  logging out removes the token from the browser.
- **No pagination.** Lists return every matching row. That is fine for small teams but not for
  large datasets.
- **No real-time updates.** The UI shows changes after navigation or a refetch, not through
  websockets.
- **No automated frontend tests.** The frontend is covered by lint, a successful build and manual
  testing. There are no component or end-to-end tests yet.
- **Tokens are stored in `localStorage`.** This is simple, but more exposed to XSS than an
  httpOnly cookie.

## Future improvements

- Email invitations for people who have not registered yet.
- Refresh tokens and token revocation on the server.
- Pagination and server-side list counts.
- Real-time updates over websockets for tasks, comments and activity.
- File attachments and notifications.
- Role-based permissions beyond owner and member.
- Component tests (React Testing Library), end-to-end tests (Playwright), and CI with GitHub
  Actions.
