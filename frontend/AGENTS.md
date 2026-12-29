
<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->


# AGENTS.md — FRONTEND

## 1. Frontend Context

The frontend is the user interface of the Teknosure construction
reservation management platform.

It allows the four business roles to interact with the platform:

- Administrator.
- Conducteur de travaux.
- Maître d'œuvre / OPC.
- Entreprise intervenante.

The frontend must provide a clear, reliable and responsive experience
for both desktop and mobile users.

## 2. Technology Stack

- Next.js with App Router.
- React.
- TypeScript.
- CSS Modules.
- Existing global CSS.
- Next.js API routes.
- HTTP communication with the FastAPI backend.

Use the versions defined in package.json and package-lock.json.

Do not introduce new frameworks or styling libraries without approval.

## 3. Existing Project Structure

Respect the existing structure:

frontend/
├── src/
│   └── app/
│       ├── api/
│       │   ├── auth/
│       │   └── reserves/
│       ├── Components/
│       │   ├── AuthRecoveryProvider.tsx
│       │   └── RoleNavigation/
│       ├── Pages/
│       │   ├── Admin/
│       │   ├── ConducteurTravaux/
│       │   ├── Entreprise/
│       │   ├── MaitreOeuvreOPC/
│       │   ├── Shared/
│       │   └── Workspace/
│       ├── globals.css
│       ├── layout.tsx
│       └── page.tsx
├── public/
├── package.json
├── package-lock.json
├── tsconfig.json
├── next.config.ts
└── eslint.config.mjs

This is an architectural reference, not a guarantee that every listed
file or directory exists in every version.

Inspect the actual source before introducing new files.

## 4. Next.js Documentation

Before implementing Next.js-specific functionality:

1. Check the installed Next.js version.
2. Consult the corresponding local documentation in
   node_modules/next/dist/docs/.
3. Follow the installed version's conventions.
4. Avoid deprecated APIs.
5. Do not assume that APIs from older Next.js versions remain valid.

Preserve the automatically generated Next.js agent instruction blocks
at the beginning of this file.

## 5. Application Router

Use the existing App Router architecture.

Rules:

- Keep route files focused on routing and page composition.
- Reuse existing page components.
- Preserve existing URL paths unless a change is approved.
- Avoid duplicate route implementations.
- Follow Next.js server/client component conventions.
- Use "use client" only when client-side functionality is required.

Do not convert entire pages into client components unnecessarily.

## 6. Components and UI Architecture

Prefer reusable components.

Before creating a component:

1. Search for an existing component with similar responsibilities.
2. Check whether it can be extended safely.
3. Reuse shared components where appropriate.
4. Avoid duplicating business logic.

Keep components focused and maintainable.

Separate:
- Presentation.
- UI state.
- API communication.
- Form validation.
- Reusable business-related frontend logic.

Do not introduce unnecessary abstraction layers.

## 7. TypeScript Rules

- Use TypeScript consistently.
- Preserve strict typing.
- Avoid the any type.
- Define explicit interfaces and types.
- Avoid unsafe type assertions.
- Handle nullable and optional values.
- Reuse shared types when available.
- Keep API response types consistent with the backend.

Do not duplicate backend schemas blindly.
Verify the actual API response structures.

## 8. Styling and Design

Respect the existing visual identity.

Rules:

- Reuse existing CSS Modules.
- Follow existing naming conventions.
- Reuse global CSS variables.
- Avoid unnecessary inline styles.
- Maintain visual consistency across role-based interfaces.
- Keep layouts responsive.
- Ensure sufficient contrast and readable typography.
- Provide visible focus states.
- Make interactive elements accessible.

Do not introduce Tailwind CSS, Bootstrap or another styling system
unless explicitly approved.

## 9. Role-Based Navigation

The application supports four roles:

### ADMIN
Access to administrative functionality.

### CONDUCTEUR_TRAVAUX
Access to construction sites, reservations, reporting and validation.

### MAITRE_OEUVRE_OPC
Access to reservations, construction progress and reporting.

### ENTREPRISE_INTERVENANTE
Access to reservations assigned to its company.

Rules:

- Follow the existing role navigation implementation.
- Reuse RoleNavigation components and configuration.
- Avoid duplicating role definitions.
- Keep navigation consistent across pages.
- Handle unauthorized states gracefully.

Important:

Frontend navigation is not a security boundary.

The backend must independently enforce every permission.

Never expose sensitive data merely because a user can access a page.

## 10. API Communication

The backend uses FastAPI.

Respect the existing API proxy and authentication implementation.

Before modifying API requests:

1. Inspect the existing API route.
2. Check the proxy implementation.
3. Identify the expected backend endpoint.
4. Check request and response formats.
5. Verify authentication handling.

Rules:

- Avoid duplicating API communication logic.
- Handle loading states.
- Handle API failures.
- Handle expired sessions.
- Avoid leaking tokens or secrets.
- Use consistent error handling.
- Preserve existing API contracts.

Do not introduce a new HTTP client library without approval.

## 11. Authentication and Sessions

Follow the existing authentication architecture.

Rules:

- Preserve HttpOnly cookie behavior where implemented.
- Never expose session tokens in localStorage.
- Do not expose password hashes or reset tokens.
- Handle session expiration.
- Protect authenticated routes appropriately.
- Avoid duplicating authentication state unnecessarily.

Frontend checks improve the user experience but never replace
backend authorization.

## 12. Reservation Interface

The reservation interface must support the business workflow:

1. Created.
2. Assigned.
3. In progress.
4. Resolution declared.
5. Validated.

Additional state:
- Cancelled.

Respect the actual backend status values.

### Reservation creation

Support:
- Description.
- Technical work package.
- Location.
- Priority.
- Photos.

The MVP requires a maximum of five photos.

### Reservation assignment

Display and manage:
- Assigned company.
- Responsible person where applicable.
- Deadline.
- Assignment status.

### Reservation follow-up

Support:
- Comments.
- Photos after correction.
- Status updates.
- Validation and rejection where authorized.
- Rejection reasons.
- Activity history.

Never implement a frontend action that bypasses backend workflow rules.

## 13. Forms and User Experience

Forms must:

- Validate required fields.
- Display understandable error messages.
- Prevent duplicate submissions.
- Indicate loading states.
- Preserve user input when appropriate.
- Provide clear success and failure feedback.

Use existing validation conventions where available.

Avoid introducing unnecessary form libraries.

## 14. Mobile and Responsive Design

The application is intended for construction-site use.

Prioritize:

- Mobile-first layouts.
- Large touch targets.
- High contrast.
- Clear visual hierarchy.
- Easy photo capture and upload.
- Short and efficient forms.
- Usability in outdoor environments.

Avoid interfaces that require unnecessary navigation.

## 15. Accessibility

Follow accessibility best practices:

- Semantic HTML.
- Labels for form controls.
- Keyboard navigation.
- Visible focus indicators.
- Accessible button names.
- Meaningful error messages.
- Appropriate contrast.

Do not use clickable non-interactive elements when semantic controls
are available.

## 16. Performance

- Avoid unnecessary client-side rendering.
- Avoid unnecessary state updates.
- Optimize image handling.
- Prevent duplicate API requests.
- Use pagination or filtering where appropriate.
- Avoid loading large datasets unnecessarily.
- Preserve Next.js optimization features.

Do not add performance abstractions without measurable justification.

## 17. Testing and Quality

Use the tools already configured in the project.

Before considering frontend work complete:

- Run ESLint.
- Run TypeScript checks when available.
- Run the production build when appropriate.
- Test affected pages.
- Test role-based navigation.
- Test loading and error states.
- Check responsive layouts.

Do not claim that checks passed if they were not executed.

## 18. Development Commands

From the frontend directory:

Install dependencies:
npm ci

Start development server:
npm run dev

Run lint:
npm run lint

Create production build:
npm run build

Inspect package.json before assuming additional scripts exist.

## 19. Agent Working Protocol

Before modifying frontend code:

1. Identify the relevant route and component.
2. Inspect related shared components.
3. Check existing CSS conventions.
4. Identify API dependencies.
5. Check role-based access.
6. Present the proposed changes.
7. Identify possible regressions.

Wait for user approval before modifying files.

After implementation, report:

- Modified files.
- UI changes.
- API changes.
- TypeScript and lint results.
- Build results.
- Known limitations.

## 20. Final Frontend Principles

The frontend must remain:

- Consistent.
- Responsive.
- Accessible.
- Secure by design.
- Maintainable.
- Compatible with the existing backend.

Preserve the current application design unless the user explicitly
requests a redesign.
