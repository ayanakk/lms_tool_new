// Real counts for the dashboards, straight from the database.
import "server-only";
import { db } from "./db";
import type { User } from "./users";

export type Stat = { label: string; value: number };

function count(sql: string, ...params: string[]): number {
  return (db.prepare(sql).get(...params) as { n: number }).n;
}

const LESSONS = "SELECT COUNT(*) AS n FROM lessons l JOIN sections s ON s.id = l.section_id JOIN courses c ON c.id = s.course_id";

export function getDashboardStats(user: User): Stat[] {
  if (user.role === "admin") {
    return [
      { label: "Students", value: count("SELECT COUNT(*) AS n FROM users WHERE role = 'student'") },
      { label: "Teachers", value: count("SELECT COUNT(*) AS n FROM users WHERE role = 'teacher'") },
      { label: "Courses", value: count("SELECT COUNT(*) AS n FROM courses") },
      { label: "Active batches", value: count("SELECT COUNT(*) AS n FROM batches WHERE status = 'active'") },
    ];
  }
  if (user.role === "teacher") {
    return [
      { label: "My courses", value: count("SELECT COUNT(*) AS n FROM courses WHERE teacher_id = ?", user.id) },
      { label: "Lessons", value: count(`${LESSONS} WHERE c.teacher_id = ?`, user.id) },
      {
        label: "Enrolled students",
        value: count("SELECT COUNT(*) AS n FROM enrollments e JOIN courses c ON c.id = e.course_id WHERE c.teacher_id = ?", user.id),
      },
      {
        label: "Waiting to be graded",
        value: count(
          `SELECT COUNT(*) AS n FROM submissions s JOIN assignments a ON a.id = s.assignment_id
           JOIN courses c ON c.id = a.course_id WHERE c.teacher_id = ? AND s.marks IS NULL`,
          user.id,
        ),
      },
    ];
  }
  return [
    {
      label: "My courses",
      value: count(
        "SELECT COUNT(*) AS n FROM enrollments e JOIN courses c ON c.id = e.course_id WHERE e.user_id = ? AND c.status = 'active'",
        user.id,
      ),
    },
    {
      label: "Lessons",
      value: count(`${LESSONS} WHERE c.status = 'active' AND c.id IN (SELECT course_id FROM enrollments WHERE user_id = ?)`, user.id),
    },
    {
      label: "Assignments to submit",
      value: count(
        `SELECT COUNT(*) AS n FROM assignments a JOIN enrollments e ON e.course_id = a.course_id AND e.user_id = ?
         JOIN courses c ON c.id = a.course_id
         WHERE c.status = 'active' AND NOT EXISTS (SELECT 1 FROM submissions s WHERE s.assignment_id = a.id AND s.student_id = e.user_id)`,
        user.id,
      ),
    },
  ];
}

// ---------- admin: recent activity, built from real records (no separate log table) ----------

export type Activity = { at: string; text: string };

export function getRecentActivity(limit = 10): Activity[] {
  return db
    .prepare(
      `SELECT at, text FROM (
         SELECT s.submitted_at AS at, u.name || ' submitted "' || a.title || '" (' || c.title || ')' AS text
           FROM submissions s JOIN users u ON u.id = s.student_id JOIN assignments a ON a.id = s.assignment_id JOIN courses c ON c.id = a.course_id
         UNION ALL
         SELECT s.graded_at, 'Work by ' || u.name || ' was graded: "' || a.title || '" (' || c.title || ')'
           FROM submissions s JOIN users u ON u.id = s.student_id JOIN assignments a ON a.id = s.assignment_id JOIN courses c ON c.id = a.course_id
          WHERE s.graded_at IS NOT NULL
         UNION ALL
         SELECT e.enrolled_at, u.name || ' was enrolled in ' || c.title
           FROM enrollments e JOIN users u ON u.id = e.user_id JOIN courses c ON c.id = e.course_id
          WHERE e.enrolled_at <> ''
         UNION ALL
         SELECT a.created_at, 'Assignment "' || a.title || '" was created in ' || c.title
           FROM assignments a JOIN courses c ON c.id = a.course_id
         UNION ALL
         SELECT m.uploaded_at, 'Notes "' || m.title || '" were uploaded in ' || c.title
           FROM materials m JOIN sections sec ON sec.id = m.section_id JOIN courses c ON c.id = sec.course_id
         UNION ALL
         SELECT created_at, 'User ' || name || ' (' || role || ') was added' FROM users WHERE created_at <> ''
         UNION ALL
         SELECT created_at, 'Batch "' || name || '" was created' FROM batches
       ) ORDER BY at DESC LIMIT ?`,
    )
    .all(limit) as Activity[];
}
