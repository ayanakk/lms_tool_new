# LMS Prototype – Eclat International

A 3-day working prototype of a Learning Management System for Eclat International
(CMA USA and CMA India courses).

## Roles
- Admin
- Teacher
- Student

## Main flow
login -> open course -> submit assignment -> teacher grades it -> student analysis page -> one AI summary

## Tech
- Next.js + TypeScript + Tailwind (in `frontend/`)
- A small local database
- No Docker, no Moodle for now. Moodle will be added later, so **keep all data access in one folder** (e.g. `frontend/src/data/`). Pages and components must never talk to the database directly.

## Folders
- `frontend/` – the Next.js app
- `docs/` – documentation and the logo

## Rules
- Keep the code simple. The author has to present and explain it.
- Work one step at a time and stop after each step.
- No fake buttons. Use only clearly labelled demo data.

## Standing rules (follow these in every step)
1. **Server-side access checks:** check login, role and course access on the server for every action, page and file download. Never rely on hidden buttons.
2. **Keep existing data:** never delete or reset the real database or uploaded files. New tables/columns are added with migrations that keep current rows. Remove data only when the user asks for it, and only the items they name.
3. **Tests use a temporary folder:** run tests only with `LMS_DATA_DIR` set to a temporary folder, never against `frontend/data`.
4. **Follow the module rules** below (role modules never import each other; shared never imports a role module; only `src/data` touches the database).
5. **Checks must pass:** `npm run lint` and `npm run build` must pass before a step is finished.
6. **Finish:** commit, report in simple words (what changed, how to test, what was not verified), then stop.

## Code structure (frontend/src)
```
app/            thin route files: check access, then load a module (no UI code of its own)
modules/
  shared/       anything used by more than one role (layout, login, course view, helpers)
  admin/        admin-only components
  teacher/      teacher-only components and server actions
  student/      student-only components and server actions
data/           the ONLY place with database queries and file storage
```
Rules:
- A role module (admin, teacher, student) must never import another role module.
- `modules/shared` must never import a role module. Role-only parts are passed in as props from the route file.
- Never copy the same code into two modules. If two roles need it, move it to `modules/shared`.
- Only `src/data` may touch the database. ESLint enforces these three rules (`npm run lint`).
- Every server action and file download checks login, role and course access on the server.
- Optional: set `LMS_DATA_DIR` to use another folder for the database and uploads (used for tests).

Where to look: login/session problem -> `modules/shared/auth`, `modules/shared/lib/session.ts`.
Layout, sidebar, error page -> `modules/shared/components`. Course or assignment page -> `modules/shared/courses`,
`modules/shared/assignments`. A teacher/student-only form or action -> `modules/teacher`, `modules/student`.
Wrong data or a query -> `data/`. A URL that does not work -> `app/`.

## Brand (from eclatinternational.com)
- Logo files in `docs/`: `eclat-logo.png` (dark text, for light backgrounds) and `eclat-logo-white.png` (for dark backgrounds). Downloaded from the official website.
- Colours:
  - Navy (logo text): approx `#0D1624`
  - Orange (logo stripe): `#F47621`
  - Red (logo stripe, site accent): `#DE2C26`
  - Dark red (logo stripe): `#A81E22`
  - White: `#FFFFFF`
- Use navy for text/headers, white backgrounds, and red/orange only as accents.
