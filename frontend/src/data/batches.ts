// Batches: a named group of students and courses. Only database code here; the server actions check the admin role.
// Removing a student or course from a batch never removes enrollments, submissions or grades.
import "server-only";
import { db } from "./db";
import { enrolStudents, type Person } from "./courses";

export type BatchStatus = "active" | "closed";
export type Batch = { id: number; name: string; status: BatchStatus; createdAt: string; courseCount: number; studentCount: number };
export type BatchCourse = { id: number; title: string; category: string };

const select = `
  SELECT b.id, b.name, b.status, b.created_at AS createdAt,
    (SELECT COUNT(*) FROM batch_courses bc WHERE bc.batch_id = b.id) AS courseCount,
    (SELECT COUNT(*) FROM batch_students bs WHERE bs.batch_id = b.id) AS studentCount
  FROM batches b`;

export function listBatches(): Batch[] {
  return db.prepare(`${select} ORDER BY b.name COLLATE NOCASE`).all() as Batch[];
}

export function getBatch(id: number): Batch | undefined {
  const row = db.prepare(`${select} WHERE b.id = ?`).get(id) as Batch | undefined;
  return row && { ...row }; // plain object, so it can be passed to a client form
}

export function isBatchNameTaken(name: string, exceptId = 0): boolean {
  return !!db.prepare("SELECT 1 FROM batches WHERE name = ? COLLATE NOCASE AND id <> ?").get(name, exceptId);
}

export function createBatch(name: string): number {
  const result = db.prepare("INSERT INTO batches (name, status, created_at) VALUES (?, 'active', ?)").run(name, new Date().toISOString());
  return Number(result.lastInsertRowid);
}

export function updateBatch(id: number, name: string, status: BatchStatus) {
  db.prepare("UPDATE batches SET name = ?, status = ? WHERE id = ?").run(name, status, id);
}

// ---------- members ----------

export function listBatchCourses(batchId: number): BatchCourse[] {
  return db
    .prepare(
      `SELECT c.id, c.title, c.region AS category FROM batch_courses bc JOIN courses c ON c.id = bc.course_id
       WHERE bc.batch_id = ? ORDER BY c.title COLLATE NOCASE`,
    )
    .all(batchId) as BatchCourse[];
}

export function listCoursesNotInBatch(batchId: number): BatchCourse[] {
  return db
    .prepare(
      `SELECT id, title, region AS category FROM courses
       WHERE id NOT IN (SELECT course_id FROM batch_courses WHERE batch_id = ?) ORDER BY title COLLATE NOCASE`,
    )
    .all(batchId) as BatchCourse[];
}

export function listBatchStudents(batchId: number): Person[] {
  return db
    .prepare(
      `SELECT u.id, u.name, u.email FROM batch_students bs JOIN users u ON u.id = bs.user_id
       WHERE bs.batch_id = ? ORDER BY u.name COLLATE NOCASE`,
    )
    .all(batchId) as Person[];
}

export function searchStudentsForBatch(batchId: number, search: string): Person[] {
  const like = `%${search.replace(/[\\%_]/g, "\\$&")}%`;
  return db
    .prepare(
      `SELECT id, name, email FROM users
       WHERE role = 'student' AND status = 'active' AND (name LIKE ? ESCAPE '\\' OR email LIKE ? ESCAPE '\\')
         AND id NOT IN (SELECT user_id FROM batch_students WHERE batch_id = ?)
       ORDER BY name COLLATE NOCASE LIMIT 50`,
    )
    .all(like, like, batchId) as Person[];
}

function inTransaction(work: () => number): number {
  db.exec("BEGIN");
  try {
    const n = work();
    db.exec("COMMIT");
    return n;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

export function addBatchStudents(batchId: number, studentIds: string[]): number {
  const add = db.prepare(
    "INSERT OR IGNORE INTO batch_students (batch_id, user_id) SELECT ?, id FROM users WHERE id = ? AND role = 'student'",
  );
  return inTransaction(() => studentIds.reduce((n, id) => n + Number(add.run(batchId, id).changes), 0));
}

export function removeBatchStudents(batchId: number, studentIds: string[]): number {
  const remove = db.prepare("DELETE FROM batch_students WHERE batch_id = ? AND user_id = ?");
  return inTransaction(() => studentIds.reduce((n, id) => n + Number(remove.run(batchId, id).changes), 0));
}

export function addBatchCourses(batchId: number, courseIds: number[]): number {
  const add = db.prepare("INSERT OR IGNORE INTO batch_courses (batch_id, course_id) SELECT ?, id FROM courses WHERE id = ?");
  return inTransaction(() => courseIds.reduce((n, id) => n + Number(add.run(batchId, id).changes), 0));
}

export function removeBatchCourses(batchId: number, courseIds: number[]): number {
  const remove = db.prepare("DELETE FROM batch_courses WHERE batch_id = ? AND course_id = ?");
  return inTransaction(() => courseIds.reduce((n, id) => n + Number(remove.run(batchId, id).changes), 0));
}

// Enrols every active student of the batch in every course of the batch. Students already enrolled are skipped.
export function enrolWholeBatch(batchId: number): { enrolled: number; students: number; courses: number } {
  const students = listBatchStudents(batchId).map((s) => s.id);
  const courses = listBatchCourses(batchId);
  let enrolled = 0;
  for (const c of courses) enrolled += enrolStudents(c.id, students);
  return { enrolled, students: students.length, courses: courses.length };
}

// Puts the given students in the batch and enrols them in every course of the batch.
export function enrolStudentsInBatch(batchId: number, studentIds: string[]): number {
  addBatchStudents(batchId, studentIds);
  let enrolled = 0;
  for (const c of listBatchCourses(batchId)) enrolled += enrolStudents(c.id, studentIds);
  return enrolled;
}
