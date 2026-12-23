import "server-only";
import { db } from "./db";

export type Material = { id: number; sectionId: number; title: string; fileName: string; uploadedAt: string };

export function getSectionCourseId(sectionId: number): number | undefined {
  const row = db.prepare("SELECT course_id AS courseId FROM sections WHERE id = ?").get(sectionId) as
    | { courseId: number }
    | undefined;
  return row?.courseId;
}

export function listMaterials(courseId: number): Material[] {
  return db
    .prepare(
      `SELECT m.id, m.section_id AS sectionId, m.title, m.file_name AS fileName, m.uploaded_at AS uploadedAt
       FROM materials m JOIN sections s ON s.id = m.section_id
       WHERE s.course_id = ? ORDER BY m.id`,
    )
    .all(courseId) as Material[];
}

export function addMaterial(sectionId: number, title: string, fileName: string, storedName: string) {
  db.prepare("INSERT INTO materials (section_id, title, file_name, stored_name, uploaded_at) VALUES (?, ?, ?, ?, ?)").run(
    sectionId,
    title,
    fileName,
    storedName,
    new Date().toISOString(),
  );
}

// For downloads: which course does this file belong to, and where is it stored?
export function getMaterialFile(id: number): { courseId: number; fileName: string; storedName: string } | undefined {
  return db
    .prepare(
      `SELECT s.course_id AS courseId, m.file_name AS fileName, m.stored_name AS storedName
       FROM materials m JOIN sections s ON s.id = m.section_id WHERE m.id = ?`,
    )
    .get(id) as { courseId: number; fileName: string; storedName: string } | undefined;
}
