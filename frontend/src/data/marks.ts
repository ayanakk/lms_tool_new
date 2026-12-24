// Exam / test marks (entered by teachers) and the list of marks shown on the student's Marks tab.
// Only reads and writes. The server actions check who may do what.
import "server-only";
import { db } from "./db";

export type ExamMark = {
  id: number;
  courseId: number;
  courseTitle: string;
  studentId: string;
  subject: string;
  examName: string;
  marks: number;
  maxMarks: number;
  examDate: string; // YYYY-MM-DD
};

export type ExamInput = { courseId: number; studentId: string; subject: string; examName: string; marks: number; maxMarks: number; examDate: string };

const examSelect = `SELECT x.id, x.course_id AS courseId, c.title AS courseTitle, x.student_id AS studentId, x.subject, x.exam_name AS examName,
  x.marks, x.max_marks AS maxMarks, x.exam_date AS examDate FROM exam_marks x JOIN courses c ON c.id = x.course_id`;

export function getExamMark(id: number): ExamMark | undefined {
  const row = db.prepare(`${examSelect} WHERE x.id = ?`).get(id) as ExamMark | undefined;
  return row && { ...row };
}

// All exam marks of a student in these courses, newest exam first. `range` is an optional date filter (YYYY-MM-DD, both ends included).
export function listExamMarks(studentId: string, courseIds: number[], range: { from?: string; to?: string } = {}): ExamMark[] {
  if (courseIds.length === 0) return [];
  const where = [`x.student_id = ?`, `x.course_id IN (${courseIds.map(() => "?").join(",")})`];
  const params: (string | number)[] = [studentId, ...courseIds];
  if (range.from) { where.push("x.exam_date >= ?"); params.push(range.from); }
  if (range.to) { where.push("x.exam_date <= ?"); params.push(range.to); }
  const rows = db.prepare(`${examSelect} WHERE ${where.join(" AND ")} ORDER BY x.exam_date DESC, x.id DESC`).all(...params) as ExamMark[];
  return rows.map((r) => ({ ...r }));
}

// Is there already an entry with the same course, subject and exam name for this student? (Not counting `exceptId`.)
export function examExists(i: Pick<ExamInput, "courseId" | "studentId" | "subject" | "examName">, exceptId = 0): boolean {
  return !!db
    .prepare("SELECT 1 FROM exam_marks WHERE student_id = ? AND course_id = ? AND subject = ? AND exam_name = ? AND id <> ?")
    .get(i.studentId, i.courseId, i.subject, i.examName, exceptId); // the columns are NOCASE, so "Maths" equals "maths"
}

export function addExamMark(i: ExamInput, teacherId: string) {
  db.prepare(
    `INSERT INTO exam_marks (course_id, student_id, subject, exam_name, marks, max_marks, exam_date, created_by, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(i.courseId, i.studentId, i.subject, i.examName, i.marks, i.maxMarks, i.examDate, teacherId, new Date().toISOString());
}

export function updateExamMark(id: number, i: Pick<ExamInput, "subject" | "examName" | "marks" | "maxMarks" | "examDate">) {
  db.prepare("UPDATE exam_marks SET subject = ?, exam_name = ?, marks = ?, max_marks = ?, exam_date = ? WHERE id = ?").run(
    i.subject, i.examName, i.marks, i.maxMarks, i.examDate, id,
  );
}

export function deleteExamMark(id: number) {
  db.prepare("DELETE FROM exam_marks WHERE id = ?").run(id);
}

// ---------- graded assignments, for the Marks tab ----------

export type AssignmentMark = { id: number; courseId: number; courseTitle: string; title: string; marks: number; maxMarks: number; gradedAt: string };

export function listAssignmentMarks(studentId: string, courseIds: number[]): AssignmentMark[] {
  if (courseIds.length === 0) return [];
  const rows = db
    .prepare(
      `SELECT a.id, a.course_id AS courseId, c.title AS courseTitle, a.title, s.marks, a.max_marks AS maxMarks, s.graded_at AS gradedAt
       FROM submissions s JOIN assignments a ON a.id = s.assignment_id JOIN courses c ON c.id = a.course_id
       WHERE s.student_id = ? AND s.marks IS NOT NULL AND a.course_id IN (${courseIds.map(() => "?").join(",")})
       ORDER BY s.graded_at, a.id`,
    )
    .all(studentId, ...courseIds) as AssignmentMark[];
  return rows.map((r) => ({ ...r }));
}
