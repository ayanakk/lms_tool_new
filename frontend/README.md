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

## Step 4C: course management (admin only)
- **Site Administration > Courses**: add and edit courses (title, category, description, Active or Hidden). A **Hidden** course is not
  shown to students (list, course page, files and actions); admin and the course teacher still see it.
- **Manage** a course: change the teacher, enrol students (search name or email, tick many, one button) and remove students.
  Removing a student only removes the enrollment; their submissions and grades are kept (and show again if they are re-enrolled).
- **Site Administration > Batches**: create a batch, add courses and students, then **Enrol whole batch** (every student of the batch in every
  course of the batch; already enrolled students are skipped). Removing someone from a batch does not change course enrollments.
  A closed batch cannot be enrolled.
- **All Courses** (admin): search by title or teacher, category filter, and a **Manage** button on each card.
- **Admin dashboard**: students, teachers, courses, active batches, and recent activity built from real records
  (submissions, grading, enrollments, new users, assignments, notes, batches). Enrollments made before this step have no date, so they are not listed.
- Older databases are upgraded automatically (new `courses.status`, `enrollments.enrolled_at`, and the batch tables); existing rows are kept.
- Known gap: a newly added course has no sections or lessons yet (there is no screen to add them).

## Step 4D: more admin features (Site Administration tabs)
- **Bulk upload**: download the sample CSV (`first_name, last_name, email, phone (optional), password`), choose your file and press **Preview**.
  Every row is checked and errors are shown line by line; nothing is saved. When all rows are fine, press **Import** (all rows or none, up to 100).
  Optionally enrol the new students in a course, or in a batch (and so in all its courses). New students must choose a new password at their first login.
- **Reports**: Users, Enrolments, and Submissions and grades, each with filters and an **Export CSV** button (same filters). Pass / Fail uses the passing percentage from Settings.
  Cells that start with `=`, `+`, `-` or `@` get a `'` in front in the CSV so a spreadsheet cannot run them as formulas.
- **Activity log**: logins (also failed ones), logouts, password changes, and the main admin, teacher and student actions, newest first, with search and a role filter.
  Passwords are never written to it. A failed login records the email only when it looks like an email address.
- **Announcements**: the admin writes one for everyone, a role, or a course (its teacher and enrolled students; students of a Hidden course do not get it).
  Users see them under the bell icon in the top bar (unread count) on the **Notifications** page, with "Mark all as read".
- **Settings**: institute name (login page, footer), contact email (login page, footer) and passing percentage (reports and the student's graded work). Only these three exist because only these are used.
- Older databases are upgraded automatically (new tables `activity_log`, `announcements`, `announcement_reads`, `settings`); existing rows are kept.
