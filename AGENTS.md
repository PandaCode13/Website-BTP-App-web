
# AGENTS.md — TEKNOSURE

## 1. Project Context

Teknosure is a web application designed to digitalize construction-site defect and
reservation management for companies in the construction industry (BTP).

The platform centralizes:
- Construction sites and technical work packages.
- Organizations and intervening companies.
- Users, roles and permissions.
- Construction reservations and non-conformities.
- Corrective actions and follow-up.
- Photos, comments and activity history.
- Notifications and reporting.

The main objective is to provide a reliable, secure and mobile-friendly
application allowing users to create, assign, track and validate construction
reservations.

The application must follow the approved project specifications and existing
business rules.

## 2. Main Objectives

When working on this project:

1. Preserve the existing architecture and conventions.
2. Maintain consistency between frontend and backend.
3. Prioritize security and data integrity.
4. Avoid unnecessary complexity.
5. Produce maintainable, readable and testable code.
6. Implement features according to the project requirements.
7. Avoid regressions in existing functionality.

Do not redesign or rewrite the application without a clear technical reason
and explicit user approval.

## 3. Technology Stack

### Frontend
- Next.js (App Router)
- React
- TypeScript
- CSS Modules and existing CSS conventions
- Next.js API routes used as authentication/API proxies

### Backend
- Python
- FastAPI
- SQLAlchemy
- Pydantic
- Alembic

### Database
- PostgreSQL

### Infrastructure
- Docker
- Docker Compose
- Git and GitHub
- Mailpit for local email testing

Use the versions and dependencies already declared in the project manifests.
Do not upgrade frameworks or dependencies without authorization.

## 4. Architecture

The project is separated into two main applications:

### frontend/
Responsible for:
- User interface and navigation.
- Authentication screens and session handling.
- Role-based user experience.
- Forms and data validation.
- API communication.
- Responsive and mobile-friendly interfaces.

### backend/
Responsible for:
- REST API.
- Business logic.
- Authentication and authorization.
- Database operations.
- Data validation.
- Reservation workflow.
- File and photo management.
- Email notifications.

### Communication

The frontend communicates with the backend through HTTP API requests.

Respect the existing API proxy and authentication mechanisms.
Do not introduce a second authentication mechanism without approval.

## 5. Business Roles

The application defines four principal roles:

### ADMIN
- Manage the organization.
- Manage users and permissions.
- Manage intervening companies.
- Access organization-level administration.

### CONDUCTEUR_TRAVAUX
- Manage construction sites and reservations.
- Assign reservations to companies.
- Set deadlines.
- Follow corrective actions.
- Validate or reject reservation closures.

### MAITRE_OEUVRE_OPC
- Create and consult reservations.
- Follow construction progress.
- Consult and export reports.
- Validate or reject reservation closures.

### ENTREPRISE_INTERVENANTE
- Access only reservations assigned to its company.
- Add comments and photos.
- Report corrective actions.
- Declare reservations as resolved.

An intervening company must never validate its own reservation closure.

Always verify actual role identifiers and permission implementations
in the source code before changing authorization logic.

## 6. Reservation Business Workflow

The expected reservation lifecycle is:

1. CREATED
2. ASSIGNED
3. IN_PROGRESS
4. RESOLUTION_DECLARED
5. VALIDATED

Additional status:
- CANCELLED

Business rules:

- A reservation requires a photo and a work package.
- Assignment requires an intervening company and a deadline.
- An intervening company can declare a resolution.
- A resolution declaration requires an after-correction photo.
- Only authorized issuers can validate or reject a resolution.
- A rejection requires a reason and returns the reservation to IN_PROGRESS.
- Cancellation requires a reason.
- Every status transition must be recorded in the activity history.

Use the actual enum values and naming conventions already present in the
database and backend. Do not rename existing statuses without authorization.

## 7. Development Rules

Before modifying code:

1. Inspect the relevant files.
2. Understand the existing implementation.
3. Identify dependencies and affected modules.
4. Check whether an existing component or service can be reused.
5. Identify potential regressions and security implications.

Do not:

- Rewrite entire files unnecessarily.
- Duplicate existing business logic.
- Introduce unnecessary abstractions.
- Modify unrelated modules.
- Change public API contracts without justification.
- Remove existing features without authorization.
- Install packages without authorization.
- Modify environment secrets.
- Invent missing business requirements.

Prefer small, focused and reversible changes.

## 8. Security Requirements

Security is a priority.

Always:

- Validate all external input.
- Enforce authorization on the backend.
- Verify organization and company ownership.
- Prevent cross-organization data access.
- Protect authentication sessions.
- Hash passwords using the existing secure implementation.
- Keep secrets outside source code.
- Validate uploaded files and their content.
- Avoid exposing internal errors or sensitive information.
- Apply safe database queries and transactions.

Never rely exclusively on frontend role checks for security.

Every sensitive endpoint must enforce permissions server-side.

## 9. Database Rules

- Use SQLAlchemy for database interactions.
- Use Alembic for schema migrations.
- Respect existing relationships and constraints.
- Avoid destructive schema changes.
- Preserve existing data.
- Use transactions where business consistency requires them.
- Consider organization isolation in every relevant query.

Before creating a migration:

1. Inspect the existing models.
2. Inspect the migration history.
3. Check current database constraints.
4. Explain the proposed schema changes.
5. Wait for authorization before destructive operations.

Never reset, drop or recreate a database without explicit approval.

## 10. API Rules

- Follow REST conventions.
- Use Pydantic schemas for request and response validation.
- Keep routers focused on HTTP concerns.
- Place reusable business logic in services.
- Return consistent HTTP status codes.
- Handle errors explicitly.
- Preserve existing endpoint compatibility where possible.
- Document new or modified endpoints.

## 11. Frontend Rules

- Use TypeScript with strict typing.
- Follow the existing Next.js App Router structure.
- Reuse existing components and styles.
- Keep components focused and maintainable.
- Avoid unnecessary client components.
- Handle loading, empty and error states.
- Validate user input.
- Keep role-based navigation consistent with backend permissions.
- Ensure responsive layouts for desktop and mobile.

Do not introduce a new UI framework or styling system without authorization.

## 12. Testing and Quality

Before considering a task complete:

- Run relevant backend tests when available.
- Run relevant frontend checks.
- Run ESLint when available.
- Run TypeScript checks when available.
- Run production builds when appropriate.
- Verify important business rules.
- Check for regressions.

Never claim that tests passed if they were not executed.

Report any tests that could not be executed and explain why.

## 13. Git Rules

- Preserve the existing Git history.
- Do not overwrite unrelated user changes.
- Never run destructive Git commands without approval.
- Do not commit or push without authorization.
- Keep changes focused.
- Provide a clear summary of modifications.

## 14. Agent Working Protocol

For every non-trivial task:

### Before implementation
1. Restate the objective.
2. Inspect relevant files.
3. Identify the root cause or implementation requirements.
4. List proposed files to modify.
5. Explain the implementation plan.
6. Identify risks and tests.

Present the plan and wait for approval before modifying files.

### During implementation
- Follow the approved plan.
- Avoid unrelated changes.
- Keep the user informed of important discoveries.
- Stop and request clarification if requirements are ambiguous.

### After implementation
Provide:

1. Summary of completed work.
2. List of modified files.
3. Explanation of technical decisions.
4. Tests executed and their results.
5. Known limitations.
6. Recommended next steps.

## 15. Documentation

When introducing significant functionality:

- Update relevant documentation.
- Document new environment variables in `.env.example`.
- Document API changes.
- Explain migration requirements.
- Keep project instructions consistent with the actual codebase.

## 16. Priority of Instructions

When instructions conflict:

1. Explicit user instructions.
2. Applicable project-specific instructions.
3. This root AGENTS.md.
4. Existing project conventions.
5. General development best practices.

Never interpret an instruction as permission to expose secrets,
delete user data or perform destructive operations.
