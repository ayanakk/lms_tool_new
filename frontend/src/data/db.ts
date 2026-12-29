// The only place that opens the database. Uses Node's built-in SQLite (node:sqlite).
// The database file is created automatically (frontend/data/lms.db) and filled with demo data.
import "server-only";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { DATA_DIR } from "./paths";
import { seedDemoData } from "./seed";

const schema = `
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    role TEXT NOT NULL CHECK (role IN ('admin','teacher','student')),
    password_hash TEXT NOT NULL,
    first_name TEXT NOT NULL DEFAULT '',
    last_name TEXT NOT NULL DEFAULT '',
    phone TEXT,
    status TEXT NOT NULL DEFAULT 'active',
    force_password_change INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT ''
  );
  CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    region TEXT NOT NULL,
    description TEXT NOT NULL,
    teacher_id TEXT NOT NULL REFERENCES users(id)
  );
  CREATE TABLE IF NOT EXISTS enrollments (
    user_id TEXT NOT NULL REFERENCES users(id),
    course_id INTEGER NOT NULL REFERENCES courses(id),
    PRIMARY KEY (user_id, course_id)
  );
  CREATE TABLE IF NOT EXISTS sections (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER NOT NULL REFERENCES courses(id),
    title TEXT NOT NULL,
    position INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS lessons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    section_id INTEGER NOT NULL REFERENCES sections(id),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    position INTEGER NOT NULL
  );
  -- Step 4. "IF NOT EXISTS" means an existing database just gets these new tables.
  -- Dates are stored as UTC text (ISO format). Files are stored on disk; only their random name is kept here.
  CREATE TABLE IF NOT EXISTS materials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    section_id INTEGER NOT NULL REFERENCES sections(id),
    title TEXT NOT NULL,
    file_name TEXT NOT NULL,
    stored_name TEXT NOT NULL,
    uploaded_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS assignments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER NOT NULL REFERENCES courses(id),
    title TEXT NOT NULL,
    instructions TEXT NOT NULL,
    due_at TEXT NOT NULL,
    max_marks INTEGER NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    assignment_id INTEGER NOT NULL REFERENCES assignments(id),
    student_id TEXT NOT NULL REFERENCES users(id),
    file_name TEXT NOT NULL,
    stored_name TEXT NOT NULL,
    submitted_at TEXT NOT NULL,
    is_late INTEGER NOT NULL,
    marks REAL,
    feedback TEXT,
    graded_at TEXT,
    UNIQUE (assignment_id, student_id)
  );
  -- Step 4C. Batches: a named group of students and courses. Removing a batch link never touches enrollments or submissions.
  CREATE TABLE IF NOT EXISTS batches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','closed')),
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS batch_courses (
    batch_id INTEGER NOT NULL REFERENCES batches(id),
    course_id INTEGER NOT NULL REFERENCES courses(id),
    PRIMARY KEY (batch_id, course_id)
  );
  CREATE TABLE IF NOT EXISTS batch_students (
    batch_id INTEGER NOT NULL REFERENCES batches(id),
    user_id TEXT NOT NULL REFERENCES users(id),
    PRIMARY KEY (batch_id, user_id)
  );
  -- Step 4D. The activity log keeps the user's name next to the id, so old lines stay readable. Passwords are never stored in it.
  CREATE TABLE IF NOT EXISTS activity_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    at TEXT NOT NULL,
    user_id TEXT,
    user_name TEXT NOT NULL,
    role TEXT NOT NULL,
    action TEXT NOT NULL,
    detail TEXT NOT NULL DEFAULT ''
  );
  CREATE INDEX IF NOT EXISTS activity_log_at ON activity_log (at);
  CREATE TABLE IF NOT EXISTS announcements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    audience TEXT NOT NULL CHECK (audience IN ('all','role','course')),
    role TEXT,
    course_id INTEGER REFERENCES courses(id),
    created_by TEXT NOT NULL REFERENCES users(id),
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS announcement_reads (
    announcement_id INTEGER NOT NULL REFERENCES announcements(id),
    user_id TEXT NOT NULL REFERENCES users(id),
    PRIMARY KEY (announcement_id, user_id)
  );
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
  -- Step 5. Lessons a student marked complete, and the last AI summary made for a student (so it is not paid for on every page view).
  CREATE TABLE IF NOT EXISTS lesson_progress (
    user_id TEXT NOT NULL REFERENCES users(id),
    lesson_id INTEGER NOT NULL REFERENCES lessons(id),
    completed_at TEXT NOT NULL,
    PRIMARY KEY (user_id, lesson_id)
  );
  CREATE TABLE IF NOT EXISTS ai_summaries (
    student_id TEXT NOT NULL REFERENCES users(id),
    scope_key TEXT NOT NULL,
    summary TEXT NOT NULL,
    model TEXT NOT NULL,
    created_at TEXT NOT NULL,
    PRIMARY KEY (student_id, scope_key)
  );
  -- Step 8. Optional student details (the phone number stays in users.phone) and exam marks. Only new tables: no existing row is touched.
  -- The photo is stored on disk (private); only its random file name is kept here. Dates are plain YYYY-MM-DD text.
  CREATE TABLE IF NOT EXISTS student_profiles (
    user_id TEXT PRIMARY KEY REFERENCES users(id),
    date_of_birth TEXT,
    address TEXT,
    photo_stored_name TEXT,
    father_name TEXT,
    mother_name TEXT,
    parent_phone TEXT,
    prev_qualification TEXT,
    prev_institution TEXT,
    prev_year INTEGER,
    prev_percentage REAL
  );
  CREATE TABLE IF NOT EXISTS exam_marks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER NOT NULL REFERENCES courses(id),
    student_id TEXT NOT NULL REFERENCES users(id),
    subject TEXT NOT NULL COLLATE NOCASE,
    exam_name TEXT NOT NULL COLLATE NOCASE,
    marks REAL NOT NULL,
    max_marks REAL NOT NULL,
    exam_date TEXT NOT NULL,
    created_by TEXT NOT NULL REFERENCES users(id),
    created_at TEXT NOT NULL,
    UNIQUE (student_id, course_id, subject, exam_name) -- the same exam cannot be entered twice
  );
  -- Step 7. YouTube videos (a "module" is a section) and what each student watched.
  -- Only the 11-character YouTube id is stored. A removed video is only hidden (removed_at), so its watch records are kept.
  -- "covered" has one character per second of the video: '1' = this second was watched, '0' = not. Skipped or replayed parts cannot raise it.
  CREATE TABLE IF NOT EXISTS videos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    section_id INTEGER NOT NULL REFERENCES sections(id),
    title TEXT NOT NULL,
    youtube_id TEXT NOT NULL,
    created_by TEXT NOT NULL REFERENCES users(id),
    created_at TEXT NOT NULL,
    removed_at TEXT
  );
  CREATE TABLE IF NOT EXISTS video_progress (
    user_id TEXT NOT NULL REFERENCES users(id),
    video_id INTEGER NOT NULL REFERENCES videos(id),
    plays INTEGER NOT NULL DEFAULT 0,
    watch_seconds INTEGER NOT NULL DEFAULT 0,
    duration_seconds INTEGER NOT NULL,
    covered TEXT NOT NULL,
    last_watched_at TEXT NOT NULL,
    last_saved_at TEXT NOT NULL,
    PRIMARY KEY (user_id, video_id)
  );
  -- Live classes (external Zoom / Google Meet link). Only a new table. A removed class is only hidden (removed_at).
  CREATE TABLE IF NOT EXISTS live_classes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER NOT NULL REFERENCES courses(id),
    title TEXT NOT NULL,
    starts_at TEXT NOT NULL,
    minutes INTEGER NOT NULL,
    link TEXT NOT NULL,
    created_by TEXT NOT NULL REFERENCES users(id),
    created_at TEXT NOT NULL,
    removed_at TEXT
  );
`;

// Older databases get the Step 4C columns: courses.status (Active / Hidden) and enrollments.enrolled_at.
// Existing rows are kept. Old enrollments have no date (empty text), so they are left out of "recent activity".
function addMissingCourseColumns(db: DatabaseSync) {
  const has = (table: string, column: string) =>
    (db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[]).some((c) => c.name === column);
  if (!has("courses", "status")) db.exec("ALTER TABLE courses ADD COLUMN status TEXT NOT NULL DEFAULT 'active'");
  if (!has("enrollments", "enrolled_at")) db.exec("ALTER TABLE enrollments ADD COLUMN enrolled_at TEXT NOT NULL DEFAULT ''");
  // Step 5: the time of the last successful login, and the (optional) section an assignment belongs to.
  if (!has("users", "last_login_at")) db.exec("ALTER TABLE users ADD COLUMN last_login_at TEXT");
  if (!has("assignments", "section_id")) db.exec("ALTER TABLE assignments ADD COLUMN section_id INTEGER REFERENCES sections(id)");
}

// Older databases (created before Step 4B) get the new user columns added. Existing rows are kept.
function addMissingUserColumns(db: DatabaseSync) {
  const have = (db.prepare("PRAGMA table_info(users)").all() as { name: string }[]).map((c) => c.name);
  const wanted = [
    "first_name TEXT NOT NULL DEFAULT ''",
    "last_name TEXT NOT NULL DEFAULT ''",
    "phone TEXT",
    "status TEXT NOT NULL DEFAULT 'active'",
    "force_password_change INTEGER NOT NULL DEFAULT 0",
    "created_at TEXT NOT NULL DEFAULT ''",
  ];
  for (const column of wanted) {
    if (!have.includes(column.split(" ")[0])) db.exec(`ALTER TABLE users ADD COLUMN ${column}`);
  }
  // Fill the new columns for users that already existed: split the old full name, use today as the created date.
  db.exec(`UPDATE users SET
             first_name = substr(name, 1, instr(name || ' ', ' ') - 1),
             last_name = trim(substr(name, instr(name || ' ', ' ')))
           WHERE first_name = ''`);
  db.prepare("UPDATE users SET created_at = ? WHERE created_at = ''").run(new Date().toISOString());
}

function open(): DatabaseSync {
  mkdirSync(DATA_DIR, { recursive: true });
  const db = new DatabaseSync(path.join(DATA_DIR, "lms.db"));
  db.exec("PRAGMA busy_timeout = 5000"); // wait a little instead of failing when another process (like a build worker) uses the file
  db.exec("PRAGMA foreign_keys = ON");
  db.exec(schema);
  addMissingUserColumns(db);
  addMissingCourseColumns(db);
  const { n } = db.prepare("SELECT COUNT(*) AS n FROM users").get() as { n: number };
  if (n === 0) seedDemoData(db);
  return db;
}

// Keep one connection, even when the dev server reloads files.
const g = globalThis as unknown as { lmsDb?: DatabaseSync };
export const db = (g.lmsDb ??= open());
