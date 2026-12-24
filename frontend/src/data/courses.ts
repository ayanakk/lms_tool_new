// All course queries. The "who can see what" rule lives here, in one place.
import "server-only";
import { db } from "./db";
import type { User } from "./users";

export type CourseStatus = "active" | "hidden";

export type Course = {
  id: number;
  title: string;
  category: string; // stored in the old "region" column (USA / India / anything the admin types)
  description: string;
  status: CourseStatus;
  teacherId: string;
  teacherName: string;
  sectionCount: number;
  lessonCount: number;
  studentCount: number;
};

export type Section = {
  id: number;
  title: string;
  lessons: { id: number; title: string; description: string }[];
};

// Admin sees every course, a teacher sees courses they teach,
// a student sees courses they are enrolled in, and only while the course is Active (Hidden courses are not shown to students).
function visibleTo(user: User): { where: string; params: string[] } {
  if (user.role === "admin") return { where: "1 = 1", params: [] };
  if (user.role === "teacher") return { where: "c.teacher_id = ?", params: [user.id] };
  return { where: "c.status = 'active' AND c.id IN (SELECT course_id FROM enrollments WHERE user_id = ?)", params: [user.id] };
}

const select = `
  SELECT c.id, c.title, c.region AS category, c.description, c.status, c.teacher_id AS teacherId, t.name AS teacherName,
    (SELECT COUNT(*) FROM sections s WHERE s.course_id = c.id) AS sectionCount,
    (SELECT COUNT(*) FROM lessons l JOIN sections s ON s.id = l.section_id WHERE s.course_id = c.id) AS lessonCount,
    (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) AS studentCount
  FROM courses c JOIN users t ON t.id = c.teacher_id`;

// Optional search (title or teacher) and category filter, used by the All Courses page.
export function getCoursesForUser(user: User, filter: { search?: string; category?: string } = {}): Course[] {
  const { where, params } = visibleTo(user);
  const extra: string[] = [];
  if (filter.search) {
    const like = `%${filter.search.replace(/[\\%_]/g, "\\$&")}%`; // search % and _ as normal characters
    extra.push("(c.title LIKE ? ESCAPE '\\' OR t.name LIKE ? ESCAPE '\\')");
    params.push(like, like);
  }
  if (filter.category) {
    extra.push("c.region = ?");
    params.push(filter.category);
  }
  const clause = [where, ...extra].join(" AND ");
  return db.prepare(`${select} WHERE ${clause} ORDER BY c.id`).all(...params) as Course[];
}

// Categories in use, for the filter and the suggestions in the course form.
export function listCategories(): string[] {
  return (db.prepare("SELECT DISTINCT region FROM courses ORDER BY region COLLATE NOCASE").all() as { region: string }[]).map((r) => r.region);
}

// Returns undefined if the course does not exist OR this user is not allowed to see it.
export function getCourseForUser(user: User, courseId: number): Course | undefined {
  const { where, params } = visibleTo(user);
  return db.prepare(`${select} WHERE ${where} AND c.id = ?`).get(...params, courseId) as Course | undefined;
}

export function getCourseContent(courseId: number): Section[] {
  const sections = db
    .prepare("SELECT id, title FROM sections WHERE course_id = ? ORDER BY position")
    .all(courseId) as { id: number; title: string }[];
  const lessons = db.prepare("SELECT id, title, description FROM lessons WHERE section_id = ? ORDER BY position");
  return sections.map((s) => ({ ...s, lessons: lessons.all(s.id) as Section["lessons"] }));
}

// ---------- admin: add / edit courses, teacher ----------
// These only write to the database. The server actions check that the user is an admin.

export type Person = { id: string; name: string; email: string };

// Database rows have no prototype, so `{ ...row }` makes a plain object that can be passed to a client form.
export function getCourseById(courseId: number): Course | undefined {
  const row = db.prepare(`${select} WHERE c.id = ?`).get(courseId) as Course | undefined;
  return row && { ...row };
}

export function listActiveTeachers(): Person[] {
  const rows = db
    .prepare("SELECT id, name, email FROM users WHERE role = 'teacher' AND status = 'active' ORDER BY name COLLATE NOCASE")
    .all() as Person[];
  return rows.map((r) => ({ ...r })); // plain objects, see getCourseById
}

export function isActiveTeacher(userId: string): boolean {
  return !!db.prepare("SELECT 1 FROM users WHERE id = ? AND role = 'teacher' AND status = 'active'").get(userId);
}

type CourseFields = { title: string; category: string; description: string; status: CourseStatus };

export function createCourse(fields: CourseFields, teacherId: string): number {
  const result = db
    .prepare("INSERT INTO courses (title, region, description, status, teacher_id) VALUES (?, ?, ?, ?, ?)")
    .run(fields.title, fields.category, fields.description, fields.status, teacherId);
  return Number(result.lastInsertRowid);
}

export function updateCourse(courseId: number, fields: CourseFields) {
  db.prepare("UPDATE courses SET title = ?, region = ?, description = ?, status = ? WHERE id = ?").run(
    fields.title,
    fields.category,
    fields.description,
    fields.status,
    courseId,
  );
}

export function setCourseTeacher(courseId: number, teacherId: string) {
  db.prepare("UPDATE courses SET teacher_id = ? WHERE id = ?").run(teacherId, courseId);
}

// ---------- admin: enrol and remove students ----------

export function listCourseStudents(courseId: number): Person[] {
  return db
    .prepare(
      `SELECT u.id, u.name, u.email FROM enrollments e JOIN users u ON u.id = e.user_id
       WHERE e.course_id = ? ORDER BY u.name COLLATE NOCASE`,
    )
    .all(courseId) as Person[];
}

// Active students who are NOT yet in the course. `search` matches name or email.
export function searchStudentsToEnrol(courseId: number, search: string): Person[] {
  const like = `%${search.replace(/[\\%_]/g, "\\$&")}%`;
  return db
    .prepare(
      `SELECT id, name, email FROM users
       WHERE role = 'student' AND status = 'active' AND (name LIKE ? ESCAPE '\\' OR email LIKE ? ESCAPE '\\')
         AND id NOT IN (SELECT user_id FROM enrollments WHERE course_id = ?)
       ORDER BY name COLLATE NOCASE LIMIT 50`,
    )
    .all(like, like, courseId) as Person[];
}

// Only real, active students are enrolled; anything else in the list is ignored. Returns how many were added.
export function enrolStudents(courseId: number, studentIds: string[]): number {
  const add = db.prepare(
    `INSERT OR IGNORE INTO enrollments (user_id, course_id, enrolled_at)
     SELECT id, ?, ? FROM users WHERE id = ? AND role = 'student' AND status = 'active'`,
  );
  const now = new Date().toISOString();
  let added = 0;
  db.exec("BEGIN");
  try {
    for (const id of studentIds) added += Number(add.run(courseId, now, id).changes);
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
  return added;
}

// Removes only the enrollment row. Submissions and grades are NOT touched (they stay if the student is enrolled again).
export function removeStudents(courseId: number, studentIds: string[]): number {
  const remove = db.prepare("DELETE FROM enrollments WHERE course_id = ? AND user_id = ?");
  let removed = 0;
  db.exec("BEGIN");
  try {
    for (const id of studentIds) removed += Number(remove.run(courseId, id).changes);
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
  return removed;
}

// ---------- admin: courses of one user (Add user / Edit user forms) ----------

// Ids of the courses a student is enrolled in.
export function listEnrolledCourseIds(studentId: string): number[] {
  return (db.prepare("SELECT course_id AS id FROM enrollments WHERE user_id = ?").all(studentId) as { id: number }[]).map((r) => r.id);
}

// Ids of the courses a teacher teaches.
export function listTaughtCourseIds(teacherId: string): number[] {
  return (db.prepare("SELECT id FROM courses WHERE teacher_id = ?").all(teacherId) as { id: number }[]).map((r) => r.id);
}

// Every course with its id and title (for matching the "courses" column of the CSV upload).
export function listCourseTitles(): { id: number; title: string }[] {
  return (db.prepare("SELECT id, title FROM courses ORDER BY id").all() as { id: number; title: string }[]).map((r) => ({ ...r }));
}

// Makes this teacher the teacher of all these courses (each course keeps exactly one teacher, so the old one is replaced).
export function assignTeacherToCourses(teacherId: string, courseIds: number[]) {
  const set = db.prepare("UPDATE courses SET teacher_id = ? WHERE id = ?");
  db.exec("BEGIN");
  try {
    for (const id of courseIds) set.run(teacherId, id);
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

// Sets the courses of a student to exactly this list: new ones are enrolled, the others are removed.
// Only the enrollment rows are removed. Submissions and marks are never touched.
export function setStudentCourses(studentId: string, courseIds: number[]) {
  const now = listEnrolledCourseIds(studentId);
  for (const id of courseIds) if (!now.includes(id)) enrolStudents(id, [studentId]);
  for (const id of now) if (!courseIds.includes(id)) removeStudents(id, [studentId]);
}
