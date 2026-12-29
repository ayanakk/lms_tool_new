// Real counts for the admin dashboard, straight from the database.
import "server-only";
import { db } from "./db";

export type Stat = { label: string; value: number };

function count(sql: string): number {
  return (db.prepare(sql).get() as { n: number }).n;
}

export function getDashboardStats(): Stat[] {
  return [
    { label: "Students", value: count("SELECT COUNT(*) AS n FROM users WHERE role = 'student'") },
    { label: "Teachers", value: count("SELECT COUNT(*) AS n FROM users WHERE role = 'teacher'") },
    { label: "Courses", value: count("SELECT COUNT(*) AS n FROM courses") },
    { label: "Active batches", value: count("SELECT COUNT(*) AS n FROM batches WHERE status = 'active'") },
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
