// Assignments, submissions and grades. Who may do what is checked in the server actions / pages;
// these functions only read and write the database.
import "server-only";
import { db } from "./db";

export type Assignment = {
  id: number;
  courseId: number;
  sectionId: number | null; // the section it belongs to (optional, used for section-wise performance)
  title: string;
  instructions: string;
  dueAt: string; // UTC
  maxMarks: number;
};

export type Submission = {
  id: number;
  assignmentId: number;
  studentId: string;
  fileName: string;
  submittedAt: string;
  isLate: boolean;
  marks: number | null;
  feedback: string | null;
  gradedAt: string | null;
};

export type Status = "Not Submitted" | "Submitted" | "Late Submission" | "Graded";

// The one place that decides the status of a student's work.
export function statusOf(submission: Submission | undefined): Status {
  if (!submission) return "Not Submitted";
  if (submission.marks !== null) return "Graded";
  return submission.isLate ? "Late Submission" : "Submitted";
}

const assignmentColumns = "id, course_id AS courseId, section_id AS sectionId, title, instructions, due_at AS dueAt, max_marks AS maxMarks";
const submissionColumns = `id, assignment_id AS assignmentId, student_id AS studentId, file_name AS fileName,
  submitted_at AS submittedAt, is_late AS isLate, marks, feedback, graded_at AS gradedAt`;

type SubmissionRow = Omit<Submission, "isLate"> & { isLate: number };
const toSubmission = (row: SubmissionRow): Submission => ({ ...row, isLate: row.isLate === 1 });

// ---------- assignments ----------

export function listAssignments(courseId: number): Assignment[] {
  return db.prepare(`SELECT ${assignmentColumns} FROM assignments WHERE course_id = ? ORDER BY due_at`).all(courseId) as Assignment[];
}

export function getAssignment(id: number): Assignment | undefined {
  return db.prepare(`SELECT ${assignmentColumns} FROM assignments WHERE id = ?`).get(id) as Assignment | undefined;
}

export function createAssignment(courseId: number, sectionId: number | null, title: string, instructions: string, dueAt: string, maxMarks: number) {
  db.prepare(
    "INSERT INTO assignments (course_id, section_id, title, instructions, due_at, max_marks, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
  ).run(courseId, sectionId, title, instructions, dueAt, maxMarks, new Date().toISOString());
}

// ---------- submissions ----------

export function getSubmission(assignmentId: number, studentId: string): Submission | undefined {
  const row = db
    .prepare(`SELECT ${submissionColumns} FROM submissions WHERE assignment_id = ? AND student_id = ?`)
    .get(assignmentId, studentId) as SubmissionRow | undefined;
  return row && toSubmission(row);
}

// For downloads and grading: the submission plus the course it belongs to.
export function getSubmissionById(id: number): (Submission & { courseId: number; maxMarks: number; storedName: string }) | undefined {
  const row = db
    .prepare(
      `SELECT s.id, s.assignment_id AS assignmentId, s.student_id AS studentId, s.file_name AS fileName,
         s.submitted_at AS submittedAt, s.is_late AS isLate, s.marks, s.feedback, s.graded_at AS gradedAt,
         a.course_id AS courseId, a.max_marks AS maxMarks, s.stored_name AS storedName
       FROM submissions s JOIN assignments a ON a.id = s.assignment_id WHERE s.id = ?`,
    )
    .get(id) as (SubmissionRow & { courseId: number; maxMarks: number; storedName: string }) | undefined;
  return row && { ...toSubmission(row), courseId: row.courseId, maxMarks: row.maxMarks, storedName: row.storedName };
}

// Saves a student's file. A second call replaces the first. Returns the old stored file name (to delete it).
export function saveSubmission(
  assignmentId: number,
  studentId: string,
  fileName: string,
  storedName: string,
  submittedAt: string,
  isLate: boolean,
): string | undefined {
  const old = db
    .prepare("SELECT stored_name AS storedName FROM submissions WHERE assignment_id = ? AND student_id = ?")
    .get(assignmentId, studentId) as { storedName: string } | undefined;

  db.prepare(
    `INSERT INTO submissions (assignment_id, student_id, file_name, stored_name, submitted_at, is_late)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT (assignment_id, student_id) DO UPDATE SET
       file_name = excluded.file_name, stored_name = excluded.stored_name,
       submitted_at = excluded.submitted_at, is_late = excluded.is_late`,
  ).run(assignmentId, studentId, fileName, storedName, submittedAt, isLate ? 1 : 0);
  return old?.storedName;
}

export function gradeSubmission(id: number, marks: number, feedback: string) {
  db.prepare("UPDATE submissions SET marks = ?, feedback = ?, graded_at = ? WHERE id = ?").run(
    marks,
    feedback,
    new Date().toISOString(),
    id,
  );
}

// Every student enrolled in the course, with their submission (if any). For the teacher's grading list.
export function listStudentSubmissions(assignment: Assignment): { studentId: string; studentName: string; submission?: Submission }[] {
  const students = db
    .prepare(
      `SELECT u.id, u.name FROM enrollments e JOIN users u ON u.id = e.user_id
       WHERE e.course_id = ? ORDER BY u.name`,
    )
    .all(assignment.courseId) as { id: string; name: string }[];
  return students.map((s) => ({ studentId: s.id, studentName: s.name, submission: getSubmission(assignment.id, s.id) }));
}

// ---------- dashboard lists ----------

export type PendingAssignment = { id: number; courseId: number; title: string; courseTitle: string; dueAt: string };
export type RecentGrade = { assignmentId: number; courseId: number; title: string; courseTitle: string; marks: number; maxMarks: number };
export type WaitingSubmission = {
  assignmentId: number;
  courseId: number;
  title: string;
  courseTitle: string;
  studentName: string;
  submittedAt: string;
  isLate: boolean;
};

// Assignments in the student's courses that they have not submitted yet (oldest due date first).
export function getPendingAssignments(studentId: string): PendingAssignment[] {
  return db
    .prepare(
      `SELECT a.id, a.course_id AS courseId, a.title, c.title AS courseTitle, a.due_at AS dueAt
       FROM assignments a
       JOIN courses c ON c.id = a.course_id
       JOIN enrollments e ON e.course_id = a.course_id AND e.user_id = ?
       WHERE c.status = 'active' AND NOT EXISTS (SELECT 1 FROM submissions s WHERE s.assignment_id = a.id AND s.student_id = ?)
       ORDER BY a.due_at LIMIT 10`,
    )
    .all(studentId, studentId) as PendingAssignment[];
}

export function getRecentGrades(studentId: string): RecentGrade[] {
  return db
    .prepare(
      `SELECT a.id AS assignmentId, a.course_id AS courseId, a.title, c.title AS courseTitle, s.marks, a.max_marks AS maxMarks
       FROM submissions s
       JOIN assignments a ON a.id = s.assignment_id
       JOIN courses c ON c.id = a.course_id
       WHERE s.student_id = ? AND s.marks IS NOT NULL
       ORDER BY s.graded_at DESC LIMIT 5`,
    )
    .all(studentId) as RecentGrade[];
}

// Submitted work in the teacher's courses that has no marks yet (oldest first).
export function getWaitingSubmissions(teacherId: string): WaitingSubmission[] {
  const rows = db
    .prepare(
      `SELECT a.id AS assignmentId, a.course_id AS courseId, a.title, c.title AS courseTitle,
         u.name AS studentName, s.submitted_at AS submittedAt, s.is_late AS isLate
       FROM submissions s
       JOIN assignments a ON a.id = s.assignment_id
       JOIN courses c ON c.id = a.course_id
       JOIN users u ON u.id = s.student_id
       WHERE c.teacher_id = ? AND s.marks IS NULL
       ORDER BY s.submitted_at LIMIT 10`,
    )
    .all(teacherId) as (Omit<WaitingSubmission, "isLate"> & { isLate: number })[];
  return rows.map((r) => ({ ...r, isLate: r.isLate === 1 }));
}
