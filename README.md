# client-project-tracker-assessment

A full stack client project tracker for a digital agency. Project managers can track client projects, monitor progress, and manage priorities through a clean REST API and a responsive React interface.

Built as a technical assessment submission. Assessment requirements live in [`REQUIREMENTS.md`](./REQUIREMENTS.md) and the submission guide in [`SUBMISSION.md`](./SUBMISSION.md).

## Overview

- **Backend:** Laravel 12 REST API with MySQL storage and an Eloquent `Project` model.
- **Frontend:** React 19 single-page application (Vite + Tailwind CSS), consuming the API via Axios.
- The API contract uses camelCase fields (matching the provided `test_data.json`); the database stores snake_case columns. An explicit API Resource handles the translation.

## Features

- List, view, create, edit, and delete projects
- Loading, empty, and error states in the UI
- Inline form validation with server-side error feedback
- Delete confirmation dialog
- Responsive project table with status and priority badges
- Bonus: search, filter by status/priority, and sort by due date (server-side)

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Laravel 12 (PHP 8.2) |
| Database | MySQL |
| Frontend | React 19, Vite, Tailwind CSS 4 |
| HTTP client | Axios |
| Tests | PHPUnit (feature tests) |

## Architecture

```
Client Project Tracker
├── backend/          Laravel REST API
└── frontend/         React SPA
```

### Backend

- `ProjectController` is intentionally thin: it delegates validation to Form Requests and response shaping to the API Resource.
- `StoreProjectRequest` / `UpdateProjectRequest` validate camelCase API fields and return consistent 422 errors (`{ message, errors }`).
- `ProjectResource` is the single, explicit mapping layer between snake_case database columns and the camelCase API contract.
- Route model binding provides automatic 404 responses for missing resources.
- Search/filter/sort live in `index()` using safe, whitelisted query parameters.

### Frontend

- `src/api/projects.js` isolates all Axios calls from UI components.
- `App.jsx` owns simple local state (no Redux, no router — a single page app).
- Small, focused components: `ProjectList`, `ProjectForm` (shared for create/edit), `ProjectFormModal`, `ConfirmDelete`, `StatusBadge`/`PriorityBadge`.
- The Vite dev server proxies `/api` to Laravel, avoiding CORS in development.

## Folder Structure

```
backend/
├── app/
│   ├── Http/
│   │   ├── Controllers/Api/ProjectController.php
│   │   ├── Requests/StoreProjectRequest.php
│   │   ├── Requests/UpdateProjectRequest.php
│   │   └── Resources/ProjectResource.php
│   └── Models/Project.php
├── database/
│   ├── data/test_data.json          # seed data (copy of assessment file)
│   ├── factories/ProjectFactory.php
│   ├── migrations/*_create_projects_table.php
│   └── seeders/ProjectSeeder.php
├── routes/api.php
└── tests/Feature/ProjectControllerTest.php

frontend/
├── src/
│   ├── api/projects.js
│   ├── components/
│   │   ├── Badge.jsx
│   │   ├── ConfirmDelete.jsx
│   │   ├── ProjectForm.jsx
│   │   ├── ProjectFormModal.jsx
│   │   └── ProjectList.jsx
│   ├── constants.js
│   ├── App.jsx
│   └── main.jsx
└── vite.config.js
```

## MySQL Setup

A MySQL server must be running locally (e.g. XAMPP, MySQL Workbench install, or Homebrew/lnmp). Create the database (or let Laravel provision it if the user has privileges):

```sql
CREATE DATABASE client_project_tracker CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Update `backend/.env` to match your MySQL credentials:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=client_project_tracker
DB_USERNAME=root
DB_PASSWORD=
```

## Installation

### Backend

```bash
cd backend
composer install
cp .env.example .env      # then edit DB_* values (above)
php artisan key:generate
```

### Frontend

```bash
cd frontend
npm install
```

## Migration and Seeding

```bash
cd backend
php artisan migrate          # create tables
php artisan db:seed          # seed 12 projects from database/data/test_data.json
```

Or run both at once: `php artisan migrate:fresh --seed`.

Tests use an in-memory SQLite database automatically, so no MySQL setup is required to run them.

## Running the Application

Terminal 1 — API on http://127.0.0.1:8000:

```bash
cd backend
php artisan serve
```

Terminal 2 — SPA on http://localhost:5173:

```bash
cd frontend
npm run dev
```

Open http://localhost:5173. Vite proxies `/api` requests to the Laravel server.

## API Documentation

Base URL: `http://127.0.0.1:8000/api`

All responses wrap resources in a `data` key. Validation failures return `422` with `{ "message", "errors": { field: [...] } }`. Missing resources return `404` with `{ "message" }`.

### `GET /api/projects`

Returns all projects.

Optional query parameters:

| Parameter | Values |
|---|---|
| `search` | free text matching client name, project name, or description |
| `status` | `Planning`, `In Progress`, `On Hold`, `Completed` |
| `priority` | `Low`, `Medium`, `High` |
| `sortBy` | `client_name`, `project_name`, `status`, `priority`, `start_date`, `due_date` |
| `sortDirection` | `asc` (default) or `desc` |

### `GET /api/projects/{id}`

```json
{
  "data": {
    "id": 1,
    "clientName": "Acme Corporation",
    "projectName": "Corporate Website Redesign",
    "description": "Redesign and modernize the company's corporate website.",
    "status": "In Progress",
    "priority": "High",
    "startDate": "2026-06-01",
    "dueDate": "2026-07-15"
  }
}
```

### `POST /api/projects`

Create a project. `201 Created` on success.

Example payload:

```json
{
  "clientName": "Nova Fitness",
  "projectName": "Mobile App MVP",
  "description": "Develop the first version of the fitness tracking app.",
  "status": "In Progress",
  "priority": "High",
  "startDate": "2026-06-05",
  "dueDate": "2026-08-20"
}
```

### `PUT /api/projects/{id}`

Full update, same fields as create. `200 OK` on success.

### `DELETE /api/projects/{id}`

`204 No Content` on success.

### Validation Rules

| Field | Rules |
|---|---|
| `clientName` | required, string, max 255 |
| `projectName` | required, string, max 255 |
| `description` | nullable, string |
| `status` | required, one of `Planning`, `In Progress`, `On Hold`, `Completed` |
| `priority` | required, one of `Low`, `Medium`, `High` |
| `startDate` | required, date-only `Y-m-d` |
| `dueDate` | required, date-only `Y-m-d`, must be on or after `startDate` |

## Testing

```bash
cd backend
php artisan test
```

19 feature tests / 65 assertions cover: listing, single fetch, create/update/delete, 404 for missing resources, all validation rules (required fields, invalid status/priority, date ordering, datetime rejection), and the bonus search/filter/sort parameters.

## Technical Decisions

- **Laravel + React + MySQL.** The stack matches the assessment's suggested examples, is widely understood, and maps 1:1 to the required architecture: Laravel handles REST conventions, Eloquent maps the model, React keeps the UI simple and dependency-light.
- **snake_case database, camelCase API.** Database columns follow Laravel/MySQL convention (`client_name`, `project_name`, `start_date`, `due_date`), while the API keeps the camelCase contract from `test_data.json`. `ProjectResource` is the only place names are translated, so the contract stays predictable.
- **No auth, no pagination.** The assessment scopes this to a single-project-manager tracker; auth and pagination were explicitly not requested and would add noise without value here.
- **No repository/service/Redux layers.** For a thin CRUD resource they add indirection without benefit; Eloquent responses through `FormRequest` + `Resource` + a thin controller is the Laravel-idiomatic ceiling for this scope.
- **Unused Laravel defaults removed.** The stock `users`/`cache`/`jobs` migrations were removed (no auth/queues are used); this also avoids a MySQL index-length limitation those tables hit under `utf8mb4`.
- **Server-side search/filter/sort.** Query work happens in SQL (whitelisted columns, no raw input interpolation) which keeps large datasets fast and keeps the frontend stateless about data shaping.
- **Strict date-only validation** (`date_format:Y-m-d`). Datetime strings are rejected because the data model is date-scoped; this matches the seed data and keeps ordering comparisons unambiguous.

## Assumptions

- A single MySQL instance is used for development; credentials are configured in `backend/.env`.
- Duplicate client/project names are allowed (no uniqueness constraint was specified).
- `description` is optional; all other fields are required.
- Searches and filters are server-side; the UI re-fetches when they change.
- The provided `test_data.json` is the canonical seed input (a copy lives at `backend/database/data/test_data.json`).

## Technical Reflection

1. **Why this approach?** Laravel provides validation, routing, migrations and resource serialization out of the box, so the backend stays idiomatic with minimal custom code. React with plain local state keeps the frontend readable and small enough to review in one sitting. The camelCase contract from the assessment data is preserved end-to-end.

2. **Tradeoffs made.** — Skips auth, pagination, and user management in favor of a focused CRUD experience; removed unused Laravel infrastructure tables; used plain string casts instead of PHP-backed enums to keep validation messages straightforward. The tradeoff for keeping to a single-page SPA is that there are no deep links or routing.

3. **What would I improve with more time?** — Pagination for large datasets, frontend unit tests (Vitest) for the interaction workflows, PHP-backed enums for type safety, and a small smoke-test of the create→edit→delete happy path. A production deployment (e.g., Render/Vercel + managed MySQL) is also a natural next step.

4. **Most challenging part.** — Keeping the API contract consistent between the database's snake_case storage, Eloquent's defaults, and the camelCase seed data, especially validation error keys generated by Laravel's Form Requests, and ensuring all of it stays stable across create and update paths. Tests backed these decisions so the contract reads as the spec.

5. **AI tools used.** — ChatGPT and OpenCode (Claude) were used in the planning phase to finalize the architecture and folder structure, and in the implementation phase for scaffolding, code review, and debugging test failures. All code was reviewed and adjusted by hand, and the full test suite plus production build were run to verify the submission.