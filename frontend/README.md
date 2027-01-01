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

## Screens and navigation
- **Menu** (left): the pages for your role. The ☰ button narrows it to icons; on phones it slides in.
- **Find a course** (top bar): jumps to one of your own courses.
- **Bell**: announcements.
- **Your name** (top right): My profile (students), **Change password**, **Dark mode** and **Log out**. The dark mode and menu width choices are remembered in the browser.
- **Change password** (`/account/password`): any user, after entering the current password.
- **Course page**: three tabs, Course content, Assignments and Live classes (the last one says "Today" when there is a class today).
  The address keeps the open tab, for example `/courses/1#assignments`.
- Colours are named once in `src/app/globals.css`, with a light and a dark value. Shared cards, headers, badges, tabs and table styles are in
  `src/modules/shared/components/ui`.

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
- **Settings**: institute name (sidebar, footer), contact email (login page, footer) and passing percentage (reports and the student's graded work). Only these three exist because only these are used.
- Older databases are upgraded automatically (new tables `activity_log`, `announcements`, `announcement_reads`, `settings`); existing rows are kept.

## Step 5: student analysis
- **Lessons**: a student can press "Mark complete" next to a lesson (and undo it). Only students enrolled in a visible course can.
- **Student profile** (`/analysis`): lesson completion, submission rate, average score, late and missing work, last login,
  a score-trend line chart (with the pass mark) and a section-wise bar chart plus a table with the same figures (Recharts).
  An assignment can be linked to a section when the teacher creates it ("Section" box); work without a section is shown as "not linked".
- **Status**: On Track, Needs Attention, At Risk or Not Enough Data, always with the reasons and the real figures.
  All thresholds are in one documented file: `src/modules/shared/analysis/config.ts`. The pass mark comes from Settings.
  Work that was due before the student was enrolled is not counted as missing.
- **Who sees what** (checked on the server): a student sees only themselves; a teacher sees only students of their own courses;
  the admin sees everyone. Teacher and admin get a list (worst status first) with course, date and (admin) batch filters.
  The date filter applies to the assignments' due dates.
- **AI summary and revision suggestions**: set `AI_API_KEY` and `AI_MODEL` (and optionally `AI_API_BASE_URL`, default OpenAI) in
  `frontend/.env.local` (see `.env.example`). Any OpenAI-compatible service works. The summary is made when someone presses the button,
  kept in the database, and shown with its date. Only recorded figures, course and section titles are sent: no names, no emails, no ids.
  If it is not set up, the page says so. With Not Enough Data it makes no summary. Repeated clicks within 30 seconds are refused.
- **Demo data command** (separate from the app): `npm run seed:demo` adds 12 labelled demo students (`[DEMO] ...`, emails
  `demo.analysis.01..12@eclat-demo.com`, password `Demo#Analysis1`) with demo assignments, marks, lesson progress and a `[DEMO] Batch`,
  one student for each status. Run it after starting the app once (so the database is upgraded). Running it twice adds nothing twice.
  `npm run seed:demo:remove` removes only those demo items. Set `LMS_DATA_DIR` to use another folder.
- Older databases are upgraded automatically (new `lesson_progress` and `ai_summaries` tables, `users.last_login_at`, `assignments.section_id`);
  existing rows are kept. "Last login" is recorded from the next login on.

## Step 6: four fixes
- **Favicon**: the tab icon is a square "É" (white on navy, made from the logo in `docs/`; `docs/eclat-icon.png` is the source image).
  It is `src/app/icon.png` (and `apple-icon.png` for phones). The old Next.js `favicon.ico` is removed.
- **Teacher courses** (Site Administration > Users > Add user / Edit user, role Teacher): tick one or more courses. The current teacher is shown beside
  each course, and ticking a course asks for confirmation because a course has only one teacher (the old teacher is replaced). A course a teacher already
  teaches stays ticked and locked: to move it, choose a new teacher on the course's Manage page (a course may never be left without a teacher).
- **Student courses** (same forms, role Student): tick the courses. Unticking a course removes the enrolment after a confirmation; the student's submissions and marks are kept.
- **CSV upload** already existed (Step 4D, tab "Bulk upload"). It is now also reachable with an **Upload CSV** button on the Users page.
  The sample file has an optional `courses` column (course titles, several separated by `;`). Preview shows every row with its courses and errors, and
  nothing is saved until you press **Confirm and import**. Only students can be uploaded this way.
- The server refuses a teacher replacement or a student removal that was not confirmed, even if the form is bypassed.

## Live classes
- The course's teacher adds, edits and removes classes on the course page's **Live classes** tab (title, date, time in India time, length, https Zoom or Google Meet link).
- **Join** works from 10 minutes before until the class ends. It opens `/live/<id>`, which checks login, course access and time on the server
  before forwarding to the meeting link. Only enrolled students, the course teacher and admin pass.
- Students also see a strip on the dashboard for a class today, and class days marked on the calendar.

## Step 8: student profile and subject marks
- **Profile** (`/students/<id>`, "My Profile" for a student): tabs **Personal** (photo, date of birth, phone, address), **Parents**, **Education**, **Marks** and **Analysis**. A student sees them in two places: **My Profile** has Personal, Parents and Education; **My Progress** has Analysis and Marks. Every field is optional.
  - Admin edits everything (Site Administration > Users > open a student > "Open student profile"). A student edits only their own photo, phone and address. A teacher sees only photo, name, education, marks and analysis of students in their own courses.
  - Photos: JPG or PNG (checked by content), up to 2 MB, stored privately in `data/uploads` and served only by `/files/photo/<id>` after an access check.
- **Exam marks**: a teacher adds, edits and deletes test or exam marks on the **Marks** tab of a student in their own courses (course, subject, exam name, marks, maximum, date). Marks must be from 0 to the maximum, the date cannot be in the future, and the same course + subject + exam name cannot be entered twice for a student.
- **Marks tab**: graded assignments and exam marks per course, with the total and the percentage (total marks / total maximum).
- **Analysis**: exam percentages are included in the average score and the trend, each piece counted once. The rule is written in `src/modules/shared/analysis/config.ts`.
- **Privacy**: profile details are never sent to the AI service and never written to reports or the activity log (it only says "Student profile updated" with the tab name).
- New tables `student_profiles` and `exam_marks` are added automatically; existing data is kept.
