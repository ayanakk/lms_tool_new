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
      { label: "Users", value: count("SELECT COUNT(*) AS n FROM users") },
      { label: "Courses", value: count("SELECT COUNT(*) AS n FROM courses") },
      { label: "Lessons", value: count("SELECT COUNT(*) AS n FROM lessons") },
      { label: "Enrollments", value: count("SELECT COUNT(*) AS n FROM enrollments") },
      { label: "Materials", value: count("SELECT COUNT(*) AS n FROM materials") },
      { label: "Assignments", value: count("SELECT COUNT(*) AS n FROM assignments") },
      { label: "Submissions", value: count("SELECT COUNT(*) AS n FROM submissions") },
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
    { label: "My courses", value: count("SELECT COUNT(*) AS n FROM enrollments WHERE user_id = ?", user.id) },
    {
      label: "Lessons",
      value: count(`${LESSONS} WHERE c.id IN (SELECT course_id FROM enrollments WHERE user_id = ?)`, user.id),
    },
    {
      label: "Assignments to submit",
      value: count(
        `SELECT COUNT(*) AS n FROM assignments a JOIN enrollments e ON e.course_id = a.course_id AND e.user_id = ?
         WHERE NOT EXISTS (SELECT 1 FROM submissions s WHERE s.assignment_id = a.id AND s.student_id = e.user_id)`,
        user.id,
      ),
    },
  ];
}
