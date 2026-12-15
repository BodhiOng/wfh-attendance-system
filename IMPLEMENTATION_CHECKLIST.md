# WFH Attendance System — Implementation Checklist

**Start date:** 14 December 2026\
**End date:** 18 December 2026

## 14 December — Project Setup and Backend Foundation

### Project setup

- [x] Confirm repository structure: `backend/` and `frontend/`

- [x] Confirm NestJS + TypeScript backend runs successfully

- [x] Confirm React + TypeScript frontend runs successfully

- [x] Configure root README with setup instructions

- [x] Configure `.env.example`

- [x] Review and commit project-level agent skills and configuration

### Backend foundation

- [x] Configure NestJS application structure

- [x] Configure environment variables with `@nestjs/config`

- [x] Configure global validation and error handling

- [x] Configure API prefix: `/api/v1`

- [x] Configure CORS for the React frontend

- [x] Define application roles: `EMPLOYEE` and `HRD_ADMIN`

- [x] Define database entities and relationships

- [x] Prepare database migration and seed structure

- [x] Create initial authentication module structure

### Day 1 checkpoint

- [x] Backend starts successfully

- [x] Frontend starts successfully

- [x] API health endpoint responds successfully

- [x] Database design is documented and ready for implementation

## 15 December — Authentication and Employee Management

### Authentication

- [x] Create employee entity and repository

- [x] Implement password hashing

- [x] Implement login endpoint

- [x] Implement JWT access token

- [ ] Implement current-user profile endpoint

- [ ] Add authentication guard

- [ ] Add role-based authorization guard

- [ ] Reject inactive users

- [ ] Add login validation and error handling

- [ ] Seed demo Employee and HRD Admin accounts

### Employee management

- [ ] Implement create employee endpoint

- [ ] Implement employee list endpoint

- [ ] Implement employee detail endpoint

- [ ] Implement update employee endpoint

- [ ] Validate unique employee number

- [ ] Validate unique email

- [ ] Support employee status: active/inactive

- [ ] Protect employee management endpoints for HRD Admin only

- [ ] Add Swagger documentation for authentication and employee APIs

### Day 2 checkpoint

- [ ] Employee can log in

- [ ] HRD Admin can manage employee data

- [ ] Unauthorized users cannot access protected endpoints

- [ ] Demo accounts are available

## 16 December — Attendance and Photo Upload

### Attendance backend

- [ ] Create attendance entity and repository

- [ ] Add employee-to-attendance relationship

- [ ] Implement attendance submission endpoint

- [ ] Capture attendance date and time from the server

- [ ] Enforce application timezone

- [ ] Prevent duplicate attendance on the same day

- [ ] Implement personal attendance history endpoint

- [ ] Implement HRD attendance monitoring endpoint

- [ ] Add pagination and date/employee filters

- [ ] Ensure HRD attendance access is view-only

### Photo upload

- [ ] Accept multipart photo upload

- [ ] Validate JPG, JPEG, and PNG file types

- [ ] Enforce maximum file size of 5 MB

- [ ] Sanitize uploaded file names

- [ ] Store photo metadata

- [ ] Configure local photo storage for development

- [ ] Return photo path or URL in attendance details

- [ ] Clean up uploaded files when database saving fails

- [ ] Add Swagger documentation for attendance APIs

### Day 3 checkpoint

- [ ] Employee can submit one attendance with a photo

- [ ] Duplicate attendance is rejected

- [ ] Employee can view personal attendance history

- [ ] HRD Admin can view and filter all attendance records

## 17 December — React Frontend and API Integration

### Shared frontend

- [ ] Configure React Router

- [ ] Create API client with Axios or Fetch

- [ ] Implement token storage and authenticated requests

- [ ] Implement protected routes

- [ ] Implement role-based route handling

- [ ] Add loading states

- [ ] Add empty states

- [ ] Add error states

- [ ] Add responsive layout

### Employee pages

- [ ] Build Login page

- [ ] Build Employee dashboard

- [ ] Build WFH attendance page

- [ ] Build photo upload and preview component

- [ ] Display attendance date and time

- [ ] Display duplicate attendance error

- [ ] Build personal attendance history page

### HRD Admin pages

- [ ] Build HRD dashboard

- [ ] Build employee list page

- [ ] Build add employee form

- [ ] Build update employee form

- [ ] Build attendance monitoring page

- [ ] Add employee and date filters

- [ ] Add attendance detail and photo preview

- [ ] Ensure attendance pages have no edit/delete controls

### Reusable components

- [ ] Create `ProtectedRoute`

- [ ] Create `RoleGuard`

- [ ] Create `DataTable`

- [ ] Create `Pagination`

- [ ] Create `FileUploader`

- [ ] Create `StatusBadge`

- [ ] Create `Alert`

### Day 4 checkpoint

- [ ] Employee can complete the full login-to-attendance flow

- [ ] HRD Admin can complete the employee-management flow

- [ ] HRD Admin can monitor attendance from the frontend

- [ ] Frontend handles success, loading, empty, and error states

## 18 December — Testing, Security, Documentation, and Delivery

### Testing

- [ ] Test valid and invalid login

- [ ] Test inactive-user login rejection

- [ ] Test JWT authentication

- [ ] Test Employee and HRD Admin authorization

- [ ] Test employee CRUD

- [ ] Test duplicate employee number and email validation

- [ ] Test valid photo upload

- [ ] Test invalid file type rejection

- [ ] Test file size rejection

- [ ] Test duplicate daily attendance rejection

- [ ] Test employee data isolation

- [ ] Test HRD view-only attendance access

- [ ] Test attendance filters and pagination

- [ ] Run backend tests

- [ ] Run frontend build

### Security and quality

- [ ] Confirm passwords and tokens are not logged

- [ ] Confirm secrets are excluded from Git

- [ ] Confirm uploaded files are validated

- [ ] Confirm API validation is enabled globally

- [ ] Confirm CORS configuration is correct

- [ ] Confirm inactive users cannot access the application

- [ ] Run linting and formatting

- [ ] Remove unused code and debug logs

- [ ] Review responsive layout on desktop and mobile

### Documentation and delivery

- [ ] Complete README installation instructions

- [ ] Document environment variables

- [ ] Document how to run backend

- [ ] Document how to run frontend

- [ ] Document demo accounts

- [ ] Document API endpoints

- [ ] Document how to run tests

- [ ] Document known limitations

- [ ] Verify `REQUIREMENTS.md` is included

- [ ] Verify `.gitignore` is correct

- [ ] Review all acceptance criteria

- [ ] Perform final end-to-end demo

- [ ] Commit final changes

- [ ] Push final branch to Git

## Final Acceptance Checklist

- [ ] Employee can log in

- [ ] Employee can submit WFH attendance with a photo

- [ ] Attendance date and time are captured automatically

- [ ] Employee cannot submit attendance twice on the same day

- [ ] Employee can only view personal attendance history

- [ ] HRD Admin can add and update employee data

- [ ] HRD Admin can view all submitted attendance

- [ ] HRD Admin has view-only access to attendance

- [ ] Backend and frontend run locally

- [ ] API validation and error handling work correctly

- [ ] Tests pass

- [ ] Documentation is complete

- [ ] Application is ready for submission by 18 December 2026
