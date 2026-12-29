
# AGENTS.md — BACKEND

## 1. Backend Context

The backend is the business and data layer of the Teknosure platform.

It is responsible for:
- Authentication and session management.
- User and organization management.
- Construction site management.
- Technical work package management.
- Intervening company management.
- Reservation management.
- Reservation lifecycle and validation.
- Photos and attachments.
- Comments and activity history.
- Notifications and reporting.

The backend must enforce all business rules and security constraints.

## 2. Technology Stack

- Python
- FastAPI
- SQLAlchemy
- Pydantic
- PostgreSQL
- Alembic
- Uvicorn
- Docker

Use the versions defined in requirements.txt.

Do not introduce alternative frameworks or ORMs without authorization.

## 3. Existing Project Structure

Respect the existing structure:

backend/
├── app/
│   ├── core/
│   │   ├── config.py
│   │   ├── database.py
│   │   └── security.py
│   ├── models/
│   ├── routers/
│   ├── schemas/
│   ├── services/
│   ├── main.py
│   ├── create_admin.py
│   ├── seed_initial_users.py
│   └── seed_intervening_companies.py
├── migrations/
│   └── versions/
├── requirements.txt
├── Dockerfile
└── alembic.ini

The structure above describes the current architectural organization.
Inspect the actual files before assuming that every module exists.

Do not move or rename modules without justification and approval.

## 4. Architectural Responsibilities

### core/
Contains shared infrastructure:
- Application configuration.
- Database connections and sessions.
- Authentication and security utilities.

### models/
Contains SQLAlchemy database models.

Rules:
- Define relationships explicitly.
- Use appropriate foreign keys.
- Add constraints where business integrity requires them.
- Avoid duplicating database fields.
- Respect existing naming conventions.

### schemas/
Contains Pydantic schemas.

Rules:
- Separate create, update and response schemas where appropriate.
- Validate incoming data.
- Avoid exposing internal or sensitive fields.
- Use explicit response structures.

### routers/
Contains FastAPI endpoints.

Rules:
- Handle HTTP requests and responses.
- Apply authentication and authorization dependencies.
- Validate parameters and payloads.
- Delegate reusable business logic to services.
- Avoid implementing complex business logic directly inside endpoints.

### services/
Contains business logic.

Rules:
- Centralize reusable operations.
- Enforce workflow rules.
- Keep database operations consistent.
- Raise meaningful application exceptions.
- Avoid unnecessary coupling between services.

## 5. Database and SQLAlchemy

PostgreSQL is the primary database.

Use SQLAlchemy for all ORM operations.

Rules:

- Reuse the configured database session.
- Do not create independent database connections unnecessarily.
- Use explicit relationships and foreign keys.
- Avoid N+1 query problems.
- Use transactions for operations involving multiple related records.
- Handle missing records explicitly.
- Avoid exposing raw database errors to clients.

### Multi-organization isolation

Organization isolation is mandatory.

Every organization-owned resource must be accessed within the authenticated user's organization context.

Never trust organization_id supplied by the frontend without checking authorization.

Verify:
- The authenticated user's organization.
- The resource's organization.
- The intervening company's ownership.
- The user's role and permissions.

Intervening companies must only access reservations assigned to their own company.

Never assume that hiding a frontend page protects backend data.

## 6. Alembic Migrations

Alembic is responsible for database schema evolution.

Before creating or modifying a migration:

1. Inspect the existing migration history.
2. Inspect the current SQLAlchemy models.
3. Identify the exact schema change.
4. Check foreign keys and relationships.
5. Consider existing database data.

Rules:

- Do not edit historical migrations that may already have been applied.
- Do not delete migration files.
- Do not reset the migration history.
- Avoid destructive migrations.
- Provide downgrade operations where appropriate.
- Explain any data migration requirements.

Never run database reset, drop or destructive migration commands without
explicit authorization.

## 7. Authentication and Authorization

Follow the existing authentication implementation.

Rules:

- Preserve secure session handling.
- Verify session expiration and validity.
- Never store passwords in plaintext.
- Use the existing password hashing implementation.
- Protect sensitive authentication endpoints.
- Apply authorization on every protected endpoint.
- Prevent privilege escalation.
- Avoid exposing password hashes, session tokens or reset codes.

Role checks must be enforced on the backend.

## 8. Reservation Business Logic

The reservation lifecycle must respect the following transitions:

CREATED
  -> ASSIGNED
  -> IN_PROGRESS
  -> RESOLUTION_DECLARED
  -> VALIDATED

Additional transitions:
- ASSIGNED -> CANCELLED
- IN_PROGRESS -> CANCELLED
- RESOLUTION_DECLARED -> IN_PROGRESS when rejected.

Business rules:

### Creation
- Description must be validated.
- Work package is required.
- At least one photo is required according to the MVP rules.
- Priority and location must be validated.

### Assignment
- An intervening company or responsible person must be assigned.
- A deadline must be provided.
- The assignment must be authorized.

### Processing
- The assigned company can take charge of the reservation.
- Status changes must be recorded.

### Resolution declaration
- Only the assigned company can declare the resolution.
- An after-correction photo is mandatory.

### Validation
- Only authorized issuers can validate or reject the resolution.
- Rejection requires a reason.
- Rejected reservations return to IN_PROGRESS.

### Cancellation
- Cancellation requires a reason.
- Only authorized users can cancel a reservation.

Do not allow arbitrary status changes through generic update endpoints.

Implement explicit workflow validation.

Verify actual enum names and existing implementations before modifying them.

## 9. Photos and File Management

Rules:

- Validate file type and size.
- Do not trust the original filename.
- Generate safe storage filenames.
- Validate uploaded content.
- Prevent unauthorized file access.
- Avoid storing large binary files directly in PostgreSQL.
- Keep storage configuration outside source code.

The MVP requires support for up to five photos per reservation.

Consider compression and storage limits.

For production, follow the approved object-storage architecture.

Do not introduce an external storage provider without approval.

## 10. API Design

Use FastAPI and REST conventions.

Rules:

- Use appropriate HTTP methods.
- Return consistent status codes.
- Validate all request parameters.
- Use Pydantic response models.
- Keep endpoints documented through OpenAPI.
- Avoid leaking internal exceptions.
- Preserve compatibility with existing frontend consumers.

Do not change existing endpoint paths or payload structures without
checking frontend dependencies.

## 11. Email and Notifications

Use the existing email service.

For local development, preserve Mailpit integration.

Notifications may include:
- Reservation assignment.
- Deadline reminders.
- Overdue reservations.
- Important workflow changes.

Do not send real external emails during development without authorization.

Avoid sending duplicate notifications.

## 12. Testing

Use the testing framework already configured in the project.

Prioritize tests for:

- Authentication.
- Role-based authorization.
- Organization isolation.
- Reservation creation.
- Assignment.
- Workflow transitions.
- Rejection reasons.
- Photo validation.
- Database constraints.
- Error handling.

Include negative tests for unauthorized access.

Never claim that a test passed unless it was actually executed.

## 13. Commands

Inspect requirements.txt and project configuration before running commands.

Typical local commands:

Activate virtual environment:
.\.venv\Scripts\Activate.ps1

Start API:
python -m uvicorn app.main:app --reload --port 8001

Apply migrations:
alembic upgrade head

Inspect migration history:
alembic history

Check current migration:
alembic current

Use the repository's Docker Compose configuration when appropriate.

Do not execute destructive commands without approval.

## 14. Agent Workflow

Before implementing backend changes:

1. Inspect the affected router, service, schema and model.
2. Trace the existing request flow.
3. Check database relationships.
4. Check authorization and organization isolation.
5. Identify affected frontend endpoints.
6. Present the implementation plan.

Wait for approval before modifying files.

After implementation, report:
- Files modified.
- Business rules implemented.
- Database changes.
- API changes.
- Security implications.
- Tests executed.
- Remaining risks.
