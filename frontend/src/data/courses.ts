// All course queries. The "who can see what" rule lives here, in one place.
import "server-only";
import { db } from "./db";
import type { User } from "./users";

export type Course = {
  id: number;
  title: string;
  region: string;
  description: string;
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

// Admin sees every course, a teacher sees courses they teach, a student sees courses they are enrolled in.
function visibleTo(user: User): { where: string; params: string[] } {
  if (user.role === "admin") return { where: "1 = 1", params: [] };
  if (user.role === "teacher") return { where: "c.teacher_id = ?", params: [user.id] };
  return { where: "c.id IN (SELECT course_id FROM enrollments WHERE user_id = ?)", params: [user.id] };
}

const select = `
  SELECT c.id, c.title, c.region, c.description, t.name AS teacherName,
    (SELECT COUNT(*) FROM sections s WHERE s.course_id = c.id) AS sectionCount,
    (SELECT COUNT(*) FROM lessons l JOIN sections s ON s.id = l.section_id WHERE s.course_id = c.id) AS lessonCount,
    (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) AS studentCount
  FROM courses c JOIN users t ON t.id = c.teacher_id`;

export function getCoursesForUser(user: User): Course[] {
  const { where, params } = visibleTo(user);
  return db.prepare(`${select} WHERE ${where} ORDER BY c.id`).all(...params) as Course[];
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
