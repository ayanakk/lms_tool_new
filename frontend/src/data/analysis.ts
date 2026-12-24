// Raw recorded figures for the student analysis. Only reads. The maths (percentages, status) is in modules/shared/analysis.
import "server-only";
import { db } from "./db";
import { listExamMarks, type ExamMark } from "./marks";

export type SectionFacts = { id: number; courseId: number; courseTitle: string; title: string; lessonsTotal: number; lessonsDone: number };
export type AssignmentFacts = {
  id: number;
  courseId: number;
  sectionId: number | null;
  title: string;
  dueAt: string; // UTC
  maxMarks: number;
  submittedAt: string | null;
  isLate: boolean;
  marks: number | null;
  gradedAt: string | null;
};
export type StudentFacts = { lastLoginAt: string | null; sections: SectionFacts[]; assignments: AssignmentFacts[]; exams: ExamMark[] };

export function isStudent(userId: string): boolean {
  return !!db.prepare("SELECT 1 FROM users WHERE id = ? AND role = 'student'").get(userId);
}

export function getStudentLabel(studentId: string): { name: string; email: string } | undefined {
  const row = db.prepare("SELECT name, email FROM users WHERE id = ? AND role = 'student'").get(studentId) as { name: string; email: string } | undefined;
  return row && { ...row };
}

// range: only assignments whose due date is inside it are counted (UTC ISO text, either end may be empty).
// examRange: the same dates as plain YYYY-MM-DD (both ends included), used for the exam marks.
export function getStudentFacts(
  studentId: string,
  courseIds: number[],
  range: { from?: string; to?: string },
  examRange: { from?: string; to?: string } = {},
): StudentFacts {
  const last = db.prepare("SELECT last_login_at AS at FROM users WHERE id = ?").get(studentId) as { at: string | null } | undefined;
  if (courseIds.length === 0) return { lastLoginAt: last?.at ?? null, sections: [], assignments: [], exams: [] };

  const marks = courseIds.map(() => "?").join(",");
  const sections = db
    .prepare(
      `SELECT s.id, s.course_id AS courseId, c.title AS courseTitle, s.title,
         (SELECT COUNT(*) FROM lessons l WHERE l.section_id = s.id) AS lessonsTotal,
         (SELECT COUNT(*) FROM lesson_progress p JOIN lessons l ON l.id = p.lesson_id WHERE l.section_id = s.id AND p.user_id = ?) AS lessonsDone
       FROM sections s JOIN courses c ON c.id = s.course_id
       WHERE s.course_id IN (${marks}) ORDER BY s.course_id, s.position`,
    )
    .all(studentId, ...courseIds) as SectionFacts[];

  const where = [`a.course_id IN (${marks})`];
  const params: (string | number)[] = [studentId, studentId, ...courseIds];
  if (range.from) { where.push("a.due_at >= ?"); params.push(range.from); }
  if (range.to) { where.push("a.due_at < ?"); params.push(range.to); }
  const rows = db
    .prepare(
      `SELECT a.id, a.course_id AS courseId, a.section_id AS sectionId, a.title, a.due_at AS dueAt, a.max_marks AS maxMarks,
         s.submitted_at AS submittedAt, s.is_late AS isLate, s.marks, s.graded_at AS gradedAt
       FROM assignments a
       LEFT JOIN submissions s ON s.assignment_id = a.id AND s.student_id = ?
       JOIN enrollments e ON e.course_id = a.course_id AND e.user_id = ?
       WHERE ${where.join(" AND ")}
         AND (e.enrolled_at = '' OR a.due_at >= e.enrolled_at OR s.id IS NOT NULL) -- work due before the student joined is not counted
       ORDER BY a.due_at`,
    )
    .all(...params) as (Omit<AssignmentFacts, "isLate"> & { isLate: number | null })[];

  return {
    lastLoginAt: last?.at ?? null,
    sections: sections.map((s) => ({ ...s })),
    assignments: rows.map((r) => ({ ...r, isLate: r.isLate === 1 })),
    exams: listExamMarks(studentId, courseIds, examRange),
  };
}

export type AnalysisStudent = { id: string; name: string; email: string };

// Students enrolled in at least one of the courses (and in the batch, if one is chosen).
export function listStudentsInCourses(courseIds: number[], batchId: number): AnalysisStudent[] {
  if (courseIds.length === 0) return [];
  const marks = courseIds.map(() => "?").join(",");
  const params: (string | number)[] = [...courseIds];
  let batch = "";
  if (batchId) {
    batch = "AND u.id IN (SELECT user_id FROM batch_students WHERE batch_id = ?)";
    params.push(batchId);
  }
  const rows = db
    .prepare(
      `SELECT DISTINCT u.id, u.name, u.email FROM users u JOIN enrollments e ON e.user_id = u.id
       WHERE u.role = 'student' AND u.status = 'active' AND e.course_id IN (${marks}) ${batch} ORDER BY u.name COLLATE NOCASE`,
    )
    .all(...params) as AnalysisStudent[];
  return rows.map((r) => ({ ...r }));
}

// ---------- the stored AI summary ----------

export type StoredSummary = { summary: string; model: string; createdAt: string };

export function getStoredSummary(studentId: string, scopeKey: string): StoredSummary | undefined {
  const row = db
    .prepare("SELECT summary, model, created_at AS createdAt FROM ai_summaries WHERE student_id = ? AND scope_key = ?")
    .get(studentId, scopeKey) as StoredSummary | undefined;
  return row && { ...row };
}

export function saveSummary(studentId: string, scopeKey: string, summary: string, model: string) {
  db.prepare(
    `INSERT INTO ai_summaries (student_id, scope_key, summary, model, created_at) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT (student_id, scope_key) DO UPDATE SET summary = excluded.summary, model = excluded.model, created_at = excluded.created_at`,
  ).run(studentId, scopeKey, summary, model, new Date().toISOString());
}
