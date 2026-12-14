# WFH Attendance System — Local MVP ERD

This ERD is intentionally limited to the local skill-test scope defined in `REQUIREMENTS.md`. It contains only the entities needed for employee management and WFH attendance.

## Entity Relationship Diagram

```mermaid
erDiagram
    EMPLOYEE ||--o{ ATTENDANCE : submits

    EMPLOYEE {
        BIGINT id PK
        VARCHAR(50) employee_number UK
        VARCHAR(150) full_name
        VARCHAR(150) email UK
        VARCHAR(100) department
        VARCHAR(255) password_hash
        ENUM role "EMPLOYEE | HRD_ADMIN"
        ENUM status "ACTIVE | INACTIVE"
        DATETIME created_at
        DATETIME updated_at
    }

    ATTENDANCE {
        BIGINT id PK
        BIGINT employee_id FK
        DATE attendance_date
        DATETIME submitted_at
        VARCHAR(500) photo_storage_key
        VARCHAR(255) photo_original_name
        VARCHAR(50) photo_mime_type
        INT photo_size_bytes
        DATETIME created_at
    }
```

## Local MVP Constraint

Each employee can submit attendance only once per day:

```sql
UNIQUE (employee_id, attendance_date)
```

