# WFH Attendance System

A full-stack work-from-home attendance and employee management system built with React, NestJS, TypeScript, and MySQL.

The application supports employee authentication, HRD Admin employee management, photo-based attendance submission, and read-only attendance monitoring.

## Prerequisites

- Node.js 20 or newer
- npm
- MySQL 8 or compatible MySQL server

## Installation

Clone the repository and install dependencies for both applications:

```bash
git clone <repository-url>
cd wfh-attendance-system

cd backend
npm install

cd ../frontend
npm install
```

Create local environment files from the examples:

```bash
cp backend/.env.example backend/.env.development
cp frontend/.env.example frontend/.env.local
```

On Windows PowerShell, use `Copy-Item` instead of `cp`.

Configure the MySQL connection in `backend/.env.development`, create the database and `employees` table according to [REQUIREMENTS.md](REQUIREMENTS.md) and [DATABASE_ERD.md](DATABASE_ERD.md), then apply the SQL files in `backend/database/`.

## Environment variables

### Backend

| Variable                        | Purpose                                     | Default/example                  |
| ------------------------------- | ------------------------------------------- | -------------------------------- |
| `NODE_ENV`                      | Runtime environment                         | `development`                    |
| `PORT`                          | API port                                    | `3000`                           |
| `CORS_ORIGIN`                   | Allowed frontend origin(s), comma-separated | `http://localhost:5173`          |
| `APP_TIMEZONE`                  | Attendance application timezone             | `Asia/Bangkok`                   |
| `JWT_SECRET`                    | Secret used to sign access tokens           | Replace with a long random value |
| `JWT_EXPIRES_IN`                | JWT lifetime                                | `1d`                             |
| `DB_HOST`                       | MySQL host                                  | `localhost`                      |
| `DB_PORT`                       | MySQL port                                  | `3306`                           |
| `DB_NAME`                       | MySQL database                              | `wfh_attendance`                 |
| `DB_USERNAME`                   | MySQL username                              | `wfh_user`                       |
| `DB_PASSWORD`                   | MySQL password                              | Replace locally                  |
| `DB_ALLOW_PUBLIC_KEY_RETRIEVAL` | MySQL connection option                     | `true` for local development     |
| `UPLOAD_DIR`                    | Local attendance-photo directory            | `uploads`                        |
| `MAX_FILE_SIZE_MB`              | Documented upload limit                     | `5`                              |
| `DEMO_EMPLOYEE_PASSWORD`        | Seeded employee password override           | `Employee@123`                   |
| `DEMO_ADMIN_PASSWORD`           | Seeded HRD Admin password override          | `Admin@123`                      |

### Frontend

| Variable            | Purpose                            | Default/example                |
| ------------------- | ---------------------------------- | ------------------------------ |
| `VITE_API_BASE_URL` | Backend API base URL               | `http://localhost:3000/api/v1` |
| `VITE_APP_NAME`     | Visible app name and browser title | `WFH Attendance System`        |

Only frontend variables prefixed with `VITE_` are exposed to browser code. Do not put secrets in frontend environment files.

## Running the backend

From `backend/`:

```bash
npm run start:dev
```

Other backend commands:

```bash
npm run build       # Compile the backend
npm run start       # Start the development server through the env loader
npm run start:prod  # Start the compiled application
npm run seed:demo   # Create or refresh demo accounts
```

The API is available at `http://localhost:3000/api/v1`. Swagger documentation is available at `http://localhost:3000/api/docs`.

## Running the frontend

From `frontend/`:

```bash
npm run dev
```

The Vite development server normally runs at `http://localhost:5173`.

```bash
npm run build    # Type-check and build for production
npm run preview  # Preview the production build
npm run lint     # Run ESLint
```

## Demo accounts

Run `npm run seed:demo` from `backend/`. The default accounts are:

| Role      | Employee number | Email                              | Default password |
| --------- | --------------- | ---------------------------------- | ---------------- |
| Employee  | `EMP-001`       | `employee.demo@workforcehub.local` | `Employee@123`   |
| HRD Admin | `ADM-001`       | `admin.demo@workforcehub.local`    | `Admin@123`      |

Override the passwords with `DEMO_EMPLOYEE_PASSWORD` and `DEMO_ADMIN_PASSWORD`. The seed script does not print passwords or tokens.

## API endpoints

All endpoints use the `/api/v1` prefix. Protected endpoints require an `Authorization: Bearer <JWT>` header.

| Method  | Endpoint                 | Access        | Purpose                                    |
| ------- | ------------------------ | ------------- | ------------------------------------------ |
| `GET`   | `/`                      | Public        | Health response                            |
| `POST`  | `/auth/login`            | Public        | Log in by employee number or email         |
| `GET`   | `/auth/me`               | Authenticated | Read the current user                      |
| `POST`  | `/employees`             | HRD Admin     | Create an employee                         |
| `GET`   | `/employees`             | HRD Admin     | List employees                             |
| `GET`   | `/employees/:id`         | HRD Admin     | Read an employee                           |
| `PATCH` | `/employees/:id`         | HRD Admin     | Update an employee                         |
| `POST`  | `/attendance`            | Employee      | Submit one photo attendance record per day |
| `GET`   | `/attendance/history`    | Employee      | Read personal attendance history           |
| `GET`   | `/attendance/monitoring` | HRD Admin     | View filtered attendance records           |

Interactive API documentation is available at `/api/docs` while the backend is running.

## Running tests

From `backend/`:

```bash
npm test              # Run all backend unit tests
npm run test:watch    # Watch tests during development
npm run test:cov      # Generate coverage
npm run test:e2e      # Run e2e tests
npm run lint          # Run type-aware linting
npm run format        # Format backend source and tests
```

The auth and attendance test suites use mocked repositories and do not require a running MySQL server. Full application/e2e checks require the configured database and environment.

## Known limitations

- Attendance photos use local filesystem storage; production object storage is not configured.
- Database setup and migrations are not managed by an automated migration runner.
- The demo seed script is intended for local development and must not be used with production credentials.
- Frontend automated unit-test coverage is not currently configured.
- Rate limiting, password reset, refresh tokens, and account administration workflows are outside the current MVP scope.

## Project documentation

- [Requirements](REQUIREMENTS.md)
- [Database ERD](DATABASE_ERD.md)
- [Implementation checklist](IMPLEMENTATION_CHECKLIST.md)
- `frontend/.env.example` — Frontend environment template
- `backend/.env.example` — Backend environment template
