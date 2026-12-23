# Éclat International LMS (prototype)

## Run it
```
cd frontend
npm install
copy .env.example .env.local     (Mac/Linux: cp .env.example .env.local)
npm run dev
```
Open http://localhost:3000. In `.env.local`, set `SESSION_SECRET` to a long random value.

## Demo logins (fake users, for the prototype only)

| Role    | Email                  | Password     |
|---------|------------------------|--------------|
| Admin   | admin@eclat-demo.com   | Admin@123    |
| Teacher | teacher@eclat-demo.com | Teacher@123  |
| Student | student@eclat-demo.com | Student@123  |

## Where things are
See "Code structure" in `CLAUDE.md` at the project root. In short:
- `src/app` - thin route files (check access, then load a module)
- `src/modules/shared` - code used by more than one role
- `src/modules/admin`, `teacher`, `student` - code for one role only
- `src/data` - all database queries and file storage

## Step 4: materials, assignments and grading
- Teacher: open one of your courses, upload PDF notes into a section, create assignments, and grade on the assignment page.
- Student: download notes, open an assignment, upload one PDF (you can replace it until it is graded), see marks and feedback.
- Admin: can view everything but cannot submit or grade.
- Due times are entered and shown in India time (IST).
- Uploaded files are saved in `frontend/data/uploads` (random names, not in `public/`). PDFs only, max 5 MB.
- Downloads go through `/files/...` routes that check login, role and course access on the server.
- The database file `frontend/data/lms.db` is created automatically; new tables are added to an existing database.

## Step 4B: Site Administration (admin only)
- Sidebar > **Site Administration** > **Users**: list with search, role/status filters, sorting and pages of 10.
- **Add user** (Teacher or Student only; there is no public sign-up): first name, last name, email, role, optional phone,
  password, and the "Suspended" and "Force password change" boxes.
- Passwords need at least 8 characters with a digit, a lowercase letter, an uppercase letter and a special character. They are stored hashed.
- Edit a user, reset their password, **suspend** (asks for confirmation) or **reactivate**.
  A suspended user cannot log in and their open sessions stop working straight away.
- A user with "Force password change" must choose a new password at `/change-password` before using anything else.
- The role of an existing user cannot be changed, and an admin cannot suspend their own account.
- Older databases are upgraded automatically on the next start; existing users and data are kept.
