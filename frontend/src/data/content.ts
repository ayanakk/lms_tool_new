// Sections and lessons of a course. The server actions check that the user is the course's teacher or an admin.
import "server-only";
import { db } from "./db";

type Id = number | bigint;

export function getSectionCourseId(sectionId: number): number | undefined {
  return (db.prepare("SELECT course_id AS c FROM sections WHERE id = ?").get(sectionId) as { c: number } | undefined)?.c;
}

export function getLessonInfo(lessonId: number): { courseId: number; sectionId: number } | undefined {
  return db
    .prepare("SELECT s.course_id AS courseId, s.id AS sectionId FROM lessons l JOIN sections s ON s.id = l.section_id WHERE l.id = ?")
    .get(lessonId) as { courseId: number; sectionId: number } | undefined;
}

export function addSection(courseId: number, title: string): Id {
  const { n } = db.prepare("SELECT COALESCE(MAX(position), 0) AS n FROM sections WHERE course_id = ?").get(courseId) as { n: number };
  return db.prepare("INSERT INTO sections (course_id, title, position) VALUES (?, ?, ?)").run(courseId, title, n + 1).lastInsertRowid;
}

export function renameSection(sectionId: number, title: string) {
  db.prepare("UPDATE sections SET title = ? WHERE id = ?").run(title, sectionId);
}

// What is still inside a section. A section can only be removed when all of these are 0.
export function sectionContents(sectionId: number): { lessons: number; notes: number; videos: number; assignments: number } {
  const count = (sql: string) => (db.prepare(sql).get(sectionId) as { n: number }).n;
  return {
    lessons: count("SELECT COUNT(*) AS n FROM lessons WHERE section_id = ?"),
    notes: count("SELECT COUNT(*) AS n FROM materials WHERE section_id = ?"),
    videos: count("SELECT COUNT(*) AS n FROM videos WHERE section_id = ? AND removed_at IS NULL"),
    assignments: count("SELECT COUNT(*) AS n FROM assignments WHERE section_id = ?"),
  };
}

// Hidden (removed) videos still keep their watch records, so they also block removing the section.
export function hasHiddenVideos(sectionId: number): boolean {
  return !!db.prepare("SELECT 1 FROM videos WHERE section_id = ?").get(sectionId);
}

export function deleteSection(sectionId: number) {
  db.prepare("DELETE FROM sections WHERE id = ?").run(sectionId);
}

export function addLesson(sectionId: number, title: string, description: string) {
  const { n } = db.prepare("SELECT COALESCE(MAX(position), 0) AS n FROM lessons WHERE section_id = ?").get(sectionId) as { n: number };
  db.prepare("INSERT INTO lessons (section_id, title, description, position) VALUES (?, ?, ?, ?)").run(sectionId, title, description, n + 1);
}

export function updateLesson(lessonId: number, title: string, description: string) {
  db.prepare("UPDATE lessons SET title = ?, description = ? WHERE id = ?").run(title, description, lessonId);
}

// Removes the lesson and the "completed" marks students made on it.
export function deleteLesson(lessonId: number) {
  db.prepare("DELETE FROM lesson_progress WHERE lesson_id = ?").run(lessonId);
  db.prepare("DELETE FROM lessons WHERE id = ?").run(lessonId);
}
