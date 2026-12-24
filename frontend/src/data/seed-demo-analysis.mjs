// DEMO DATA COMMAND (separate from the app, run by hand):
//     npm run seed:demo           adds 12 clearly labelled demo students with assignments, marks and progress
//     npm run seed:demo:remove    removes only what this command added (demo students, their work, demo assignments, demo batch)
//
// Everything it creates is labelled: names start with "[DEMO]", emails are demo.analysis.NN@eclat-demo.com,
// assignments start with "[DEMO]", and the batch is called "[DEMO] Batch". Running it twice does not add duplicates.
// It never changes or deletes any other row. Set LMS_DATA_DIR to point it at another folder (for tests).
// It lives in src/data because only this folder may touch the database.
import { DatabaseSync } from "node:sqlite";
import { existsSync, mkdirSync, unlinkSync, writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import path from "node:path";
import bcrypt from "bcryptjs";

const dataDir = process.env.LMS_DATA_DIR ? path.resolve(process.env.LMS_DATA_DIR) : path.join(process.cwd(), "data");
const dbFile = path.join(dataDir, "lms.db");
const uploadDir = path.join(dataDir, "uploads");
const PASSWORD = "Demo#Analysis1";
const EMAIL = (n) => `demo.analysis.${String(n).padStart(2, "0")}@eclat-demo.com`;
const DAY = 86_400_000;

if (!existsSync(dbFile)) fail(`No database found at ${dbFile}. Start the app once (npm run dev) so it is created, then run this again.`);
const db = new DatabaseSync(dbFile);
db.exec("PRAGMA busy_timeout = 5000");
db.exec("PRAGMA foreign_keys = ON");

const has = (table, column) => db.prepare(`PRAGMA table_info(${table})`).all().some((c) => c.name === column);
if (!has("users", "last_login_at") || !has("assignments", "section_id") || !has("lesson_progress", "user_id")) {
  fail("The database is from an older version. Start the app once (npm run dev) so it upgrades itself, then run this again.");
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

// ---------- the demo students ----------
// scores: 12 numbers, 6 per course, oldest to newest (null = not submitted). late: indexes (0-11) submitted late.
// completion: share of lessons marked complete. login: days since last login (null = never). joined: days since enrolled.
const profiles = [
  { name: "Strong", scores: [92, 88, 90, 94, 91, 95, 89, 93, 90, 92, 96, 94], completion: 0.9, login: 1 },
  { name: "Steady", scores: [68, 72, 70, 66, 74, 71, 69, 73, 67, 72, 70, 75], completion: 0.7, login: 3 },
  { name: "Declining", scores: [88, 84, 78, 60, 45, 38, 86, 82, 74, 58, 44, 36], completion: 0.6, login: 2 },
  { name: "Often Late", scores: [60, 62, 58, 64, 61, 63, 59, 65, 60, 62, 64, 66], late: [1, 3, 4, 8], completion: 0.65, login: 4 },
  { name: "Missing Work", scores: [55, null, 60, null, null, 58, 57, null, 59, null, 56, null], completion: 0.4, login: 6 },
  { name: "Low Scores", scores: [30, 35, 28, 32, 36, 31, 29, 33, 27, 35, 30, 34], completion: 0.5, login: 2 },
  { name: "Low Lesson Completion", scores: [72, 70, 74, 71, 73, 72, 70, 74, 71, 72, 73, 70], completion: 0.2, login: 3 },
  { name: "Just Joined", scores: [null, null, null, null, null, null, null, null, null, null, null, null], completion: 0, login: 0, joined: 0 },
  { name: "Not Logged In Lately", scores: [82, 85, 80, 84, 83, 86, 81, 84, 82, 85, 83, 80], completion: 0.85, login: 30 },
  { name: "Weak Section", scores: [90, 40, 92, 45, 88, 42, 85, 38, 90, 44, 87, 40], completion: 0.75, login: 2 },
  { name: "Close To Pass Mark", scores: [48, 50, 45, 52, 47, 50, 49, 46, 51, 48, 50, 47], completion: 0.6, login: 5 },
  { name: "Good All Round", scores: [78, 80, 76, 82, 79, 81, 77, 83, 80, 78, 82, 79], completion: 0.8, login: 1 },
];
const DUE_DAYS_AGO = [70, 56, 42, 28, 14, 7]; // the 6 past assignments of each course

function pdfBytes(label) {
  return Buffer.from(`%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 100]>>endobj\n% ${label}\ntrailer<</Root 1 0 R>>\n%%EOF\n`);
}

function addDemo() {
  const courses = db.prepare("SELECT id, title FROM courses ORDER BY id LIMIT 2").all();
  if (courses.length === 0) throw new Error("There are no courses yet.");
  const now = Date.now();
  const iso = (ms) => new Date(ms).toISOString();
  mkdirSync(uploadDir, { recursive: true });

  // demo assignments (6 past + 1 upcoming per course), each linked to a section
  const assignmentIds = []; // [courseIndex][k]
  courses.forEach((course, ci) => {
    const sections = db.prepare("SELECT id FROM sections WHERE course_id = ? ORDER BY position").all(course.id);
    assignmentIds[ci] = [];
    for (let k = 0; k < 7; k++) {
      const title = `[DEMO] ${course.title} assignment ${k + 1}`;
      let row = db.prepare("SELECT id FROM assignments WHERE title = ? AND course_id = ?").get(title, course.id);
      if (!row) {
        const dueAt = iso(now + (k < 6 ? -DUE_DAYS_AGO[k] : 7) * DAY);
        const sectionId = sections.length ? sections[k % sections.length].id : null;
        const result = db
          .prepare("INSERT INTO assignments (course_id, section_id, title, instructions, due_at, max_marks, created_at) VALUES (?, ?, ?, ?, ?, 50, ?)")
          .run(course.id, sectionId, title, "Demo assignment created by the demo data command.", dueAt, iso(now - 80 * DAY));
        row = { id: Number(result.lastInsertRowid) };
      }
      assignmentIds[ci].push(row.id);
    }
  });

  const hash = bcrypt.hashSync(PASSWORD, 10);
  let created = 0;
  const demoStudentIds = [];
  profiles.forEach((p, i) => {
    const email = EMAIL(i + 1);
    if (db.prepare("SELECT 1 FROM users WHERE email = ?").get(email)) {
      demoStudentIds.push(db.prepare("SELECT id FROM users WHERE email = ?").get(email).id);
      return; // already added by an earlier run: leave it alone
    }
    created++;
    const id = randomUUID();
    demoStudentIds.push(id);
    const name = `[DEMO] ${p.name}`;
    const joinedAt = iso(now - (p.joined ?? 90) * DAY);
    db.prepare(
      `INSERT INTO users (id, name, first_name, last_name, email, role, password_hash, status, force_password_change, created_at, last_login_at)
       VALUES (?, ?, '[DEMO]', ?, ?, 'student', ?, 'active', 0, ?, ?)`,
    ).run(id, name, p.name, email, hash, joinedAt, p.login === null ? null : iso(now - p.login * DAY - 3600_000));

    courses.forEach((course, ci) => {
      db.prepare("INSERT INTO enrollments (user_id, course_id, enrolled_at) VALUES (?, ?, ?)").run(id, course.id, joinedAt);

      // lessons marked complete: the first part of the course, in order
      const lessons = db
        .prepare("SELECT l.id FROM lessons l JOIN sections s ON s.id = l.section_id WHERE s.course_id = ? ORDER BY s.position, l.position")
        .all(course.id);
      lessons.slice(0, Math.round(lessons.length * p.completion)).forEach((l, n) =>
        db.prepare("INSERT OR IGNORE INTO lesson_progress (user_id, lesson_id, completed_at) VALUES (?, ?, ?)").run(id, l.id, iso(now - (60 - n) * DAY)),
      );

      // submissions and marks
      for (let k = 0; k < 6; k++) {
        const score = p.scores[ci * 6 + k];
        if (score === null) continue;
        const dueMs = now - DUE_DAYS_AGO[k] * DAY;
        const late = (p.late ?? []).includes(ci * 6 + k);
        const stored = `${randomUUID()}.pdf`;
        writeFileSync(path.join(uploadDir, stored), pdfBytes("demo submission"));
        db.prepare(
          `INSERT INTO submissions (assignment_id, student_id, file_name, stored_name, submitted_at, is_late, marks, feedback, graded_at)
           VALUES (?, ?, 'demo-submission.pdf', ?, ?, ?, ?, 'Demo feedback.', ?)`,
        ).run(assignmentIds[ci][k], id, stored, iso(dueMs + (late ? 1 : -1) * DAY), late ? 1 : 0, Math.round(((score / 100) * 50) * 2) / 2, iso(dueMs + 3 * DAY));
      }
    });
  });

  // a demo batch with the first 6 demo students and both courses
  if (!db.prepare("SELECT 1 FROM batches WHERE name = '[DEMO] Batch'").get()) {
    const batchId = Number(db.prepare("INSERT INTO batches (name, status, created_at) VALUES ('[DEMO] Batch', 'active', ?)").run(iso(now)).lastInsertRowid);
    courses.forEach((c) => db.prepare("INSERT INTO batch_courses (batch_id, course_id) VALUES (?, ?)").run(batchId, c.id));
    demoStudentIds.slice(0, 6).forEach((id) => db.prepare("INSERT INTO batch_students (batch_id, user_id) VALUES (?, ?)").run(batchId, id));
  }

  console.log(created === 0 ? "The demo students already exist. Nothing new was added." : `Added ${created} demo students ([DEMO] ...), with demo assignments, marks and lesson progress.`);
  console.log(`Demo logins: ${EMAIL(1)} ... ${EMAIL(profiles.length)}   password: ${PASSWORD}`);
  console.log("Remove them again with: npm run seed:demo:remove");
}

function removeDemo() {
  const students = db.prepare("SELECT id FROM users WHERE email LIKE 'demo.analysis.%@eclat-demo.com' AND role = 'student'").all().map((r) => r.id);
  let files = 0;
  for (const id of students) {
    for (const s of db.prepare("SELECT stored_name FROM submissions WHERE student_id = ?").all(id)) {
      try { unlinkSync(path.join(uploadDir, s.stored_name)); files++; } catch { /* already gone */ }
    }
    db.prepare("DELETE FROM submissions WHERE student_id = ?").run(id);
    db.prepare("DELETE FROM lesson_progress WHERE user_id = ?").run(id);
    db.prepare("DELETE FROM ai_summaries WHERE student_id = ?").run(id);
    db.prepare("DELETE FROM announcement_reads WHERE user_id = ?").run(id);
    db.prepare("DELETE FROM enrollments WHERE user_id = ?").run(id);
    db.prepare("DELETE FROM batch_students WHERE user_id = ?").run(id);
    db.prepare("DELETE FROM activity_log WHERE user_id = ?").run(id);
    db.prepare("DELETE FROM users WHERE id = ?").run(id);
  }
  // demo assignments are removed only when nobody else has submitted to them
  const gone = db
    .prepare("DELETE FROM assignments WHERE title LIKE '[DEMO] %' AND id NOT IN (SELECT assignment_id FROM submissions)")
    .run().changes;
  const batch = db.prepare("SELECT id FROM batches WHERE name = '[DEMO] Batch'").get();
  if (batch) {
    db.prepare("DELETE FROM batch_students WHERE batch_id = ?").run(batch.id);
    db.prepare("DELETE FROM batch_courses WHERE batch_id = ?").run(batch.id);
    db.prepare("DELETE FROM batches WHERE id = ?").run(batch.id);
  }
  console.log(`Removed ${students.length} demo students, ${gone} demo assignments, ${files} demo files and the demo batch.`);
}

// ---------- run ----------
db.exec("BEGIN");
try {
  if (process.argv.includes("--remove")) removeDemo();
  else addDemo();
  db.exec("COMMIT");
} catch (error) {
  db.exec("ROLLBACK");
  fail(`Nothing was changed. ${error.message}`);
}
