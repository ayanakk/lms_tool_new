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
`;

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
  db.exec("PRAGMA foreign_keys = ON");
  db.exec(schema);
  addMissingUserColumns(db);
  const { n } = db.prepare("SELECT COUNT(*) AS n FROM users").get() as { n: number };
  if (n === 0) seedDemoData(db);
  return db;
}

// Keep one connection, even when the dev server reloads files.
const g = globalThis as unknown as { lmsDb?: DatabaseSync };
export const db = (g.lmsDb ??= open());
