// Lessons a student has marked complete. The server action checks that the student is enrolled in the lesson's course.
import "server-only";
import { db } from "./db";

// Which course a lesson belongs to (undefined if there is no such lesson).
export function getLessonCourseId(lessonId: number): number | undefined {
  const row = db
    .prepare("SELECT s.course_id AS courseId FROM lessons l JOIN sections s ON s.id = l.section_id WHERE l.id = ?")
    .get(lessonId) as { courseId: number } | undefined;
  return row?.courseId;
}

export function setLessonComplete(userId: string, lessonId: number, complete: boolean) {
  if (complete) {
    db.prepare("INSERT OR IGNORE INTO lesson_progress (user_id, lesson_id, completed_at) VALUES (?, ?, ?)").run(
      userId,
      lessonId,
      new Date().toISOString(),
    );
  } else {
    db.prepare("DELETE FROM lesson_progress WHERE user_id = ? AND lesson_id = ?").run(userId, lessonId);
  }
}

// The ids of the lessons this student completed in one course.
export function completedLessonIds(userId: string, courseId: number): Set<number> {
  const rows = db
    .prepare(
      `SELECT p.lesson_id AS id FROM lesson_progress p JOIN lessons l ON l.id = p.lesson_id JOIN sections s ON s.id = l.section_id
       WHERE p.user_id = ? AND s.course_id = ?`,
    )
    .all(userId, courseId) as { id: number }[];
  return new Set(rows.map((r) => r.id));
}
