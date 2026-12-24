// Report queries for the admin: users, enrolments, submissions and grades. Filters are always passed as parameters.
import "server-only";
import { db } from "./db";

export type ReportTable = { columns: string[]; rows: (string | number)[][]; total: number };

const escapeLike = (s: string) => `%${s.replace(/[\\%_]/g, "\\$&")}%`;
const EXPORT_LIMIT = 20000;

export type UsersFilter = { search: string; role: string; status: string };
export function usersReport(f: UsersFilter, limit: number): ReportTable {
  const where: string[] = [];
  const params: string[] = [];
  if (f.search) { where.push("(name LIKE ? ESCAPE '\\' OR email LIKE ? ESCAPE '\\')"); params.push(escapeLike(f.search), escapeLike(f.search)); }
  if (f.role) { where.push("role = ?"); params.push(f.role); }
  if (f.status) { where.push("status = ?"); params.push(f.status); }
  const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const total = (db.prepare(`SELECT COUNT(*) AS n FROM users ${clause}`).get(...params) as { n: number }).n;
  const rows = db
    .prepare(`SELECT name, email, role, status, created_at FROM users ${clause} ORDER BY name COLLATE NOCASE LIMIT ?`)
    .all(...params, Math.min(limit, EXPORT_LIMIT)) as Record<string, string>[];
  return { columns: ["Name", "Email", "Role", "Status", "Created (UTC)"], rows: rows.map((r) => Object.values(r)), total };
}

export type EnrolmentsFilter = { search: string; courseId: number };
export function enrolmentsReport(f: EnrolmentsFilter, limit: number): ReportTable {
  const where: string[] = [];
  const params: (string | number)[] = [];
  if (f.search) { where.push("(u.name LIKE ? ESCAPE '\\' OR u.email LIKE ? ESCAPE '\\')"); params.push(escapeLike(f.search), escapeLike(f.search)); }
  if (f.courseId) { where.push("c.id = ?"); params.push(f.courseId); }
  const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const base = `FROM enrollments e JOIN users u ON u.id = e.user_id JOIN courses c ON c.id = e.course_id JOIN users t ON t.id = c.teacher_id ${clause}`;
  const total = (db.prepare(`SELECT COUNT(*) AS n ${base}`).get(...params) as { n: number }).n;
  const rows = db
    .prepare(
      `SELECT u.name AS student, u.email AS email, c.title AS course, c.region AS category, t.name AS teacher, e.enrolled_at AS enrolledAt ${base}
       ORDER BY c.title COLLATE NOCASE, u.name COLLATE NOCASE LIMIT ?`,
    )
    .all(...params, Math.min(limit, EXPORT_LIMIT)) as Record<string, string>[];
  return {
    columns: ["Student", "Email", "Course", "Category", "Teacher", "Enrolled (UTC)"],
    rows: rows.map((r) => Object.values(r)),
    total,
  };
}

// result: graded | waiting | late | passed | failed | "" (all)
export type GradesFilter = { search: string; courseId: number; result: string };
export function gradesReport(f: GradesFilter, passingPercentage: number, limit: number): ReportTable {
  const where: string[] = [];
  const params: (string | number)[] = [];
  if (f.search) { where.push("(u.name LIKE ? ESCAPE '\\' OR u.email LIKE ? ESCAPE '\\')"); params.push(escapeLike(f.search), escapeLike(f.search)); }
  if (f.courseId) { where.push("c.id = ?"); params.push(f.courseId); }
  const percent = "s.marks * 100.0 / a.max_marks";
  if (f.result === "graded") where.push("s.marks IS NOT NULL");
  if (f.result === "waiting") where.push("s.marks IS NULL");
  if (f.result === "late") where.push("s.is_late = 1");
  if (f.result === "passed") { where.push(`s.marks IS NOT NULL AND ${percent} >= ?`); params.push(passingPercentage); }
  if (f.result === "failed") { where.push(`s.marks IS NOT NULL AND ${percent} < ?`); params.push(passingPercentage); }
  const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const base = `FROM submissions s JOIN assignments a ON a.id = s.assignment_id JOIN courses c ON c.id = a.course_id
                JOIN users u ON u.id = s.student_id ${clause}`;
  const total = (db.prepare(`SELECT COUNT(*) AS n ${base}`).get(...params) as { n: number }).n;
  const rows = db
    .prepare(
      `SELECT c.title AS course, a.title AS assignment, u.name AS student, u.email AS email, s.submitted_at AS submittedAt,
         s.is_late AS late, s.marks AS marks, a.max_marks AS max ${base}
       ORDER BY s.submitted_at DESC LIMIT ?`,
    )
    .all(...params, Math.min(limit, EXPORT_LIMIT)) as {
    course: string; assignment: string; student: string; email: string; submittedAt: string; late: number; marks: number | null; max: number;
  }[];
  return {
    columns: ["Course", "Assignment", "Student", "Email", "Submitted (UTC)", "Late", "Marks", "Out of", "Percent", "Result"],
    rows: rows.map((r) => {
      const pct = r.marks === null ? null : Math.round((r.marks * 10000) / r.max) / 100;
      return [
        r.course, r.assignment, r.student, r.email, r.submittedAt, r.late ? "Yes" : "No",
        r.marks ?? "", r.max, pct ?? "", pct === null ? "Not graded" : pct >= passingPercentage ? "Passed" : "Failed",
      ];
    }),
    total,
  };
}
