// Live classes (an external Zoom or Google Meet link). Who may see or change them is checked by the pages, actions and /live/[id].
import "server-only";
import { db } from "./db";

export type LiveClass = { id: number; courseId: number; title: string; startsAt: string; minutes: number; link: string }; // startsAt: UTC

type Fields = { title: string; startsAt: string; minutes: number; link: string };

const select = "SELECT id, course_id AS courseId, title, starts_at AS startsAt, minutes, link FROM live_classes";

// Classes of these courses, soonest first. Removed classes are left out.
export function listLiveClasses(courseIds: number[]): LiveClass[] {
  if (courseIds.length === 0) return [];
  const marks = courseIds.map(() => "?").join(",");
  const rows = db.prepare(`${select} WHERE course_id IN (${marks}) AND removed_at IS NULL ORDER BY starts_at`).all(...courseIds) as LiveClass[];
  return rows.map((r) => ({ ...r }));
}

export function getLiveClass(id: number): LiveClass | undefined {
  return db.prepare(`${select} WHERE id = ? AND removed_at IS NULL`).get(id) as LiveClass | undefined;
}

export function addLiveClass(courseId: number, f: Fields, userId: string) {
  db.prepare("INSERT INTO live_classes (course_id, title, starts_at, minutes, link, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)").run(
    courseId, f.title, f.startsAt, f.minutes, f.link, userId, new Date().toISOString(),
  );
}

export function updateLiveClass(id: number, f: Fields) {
  db.prepare("UPDATE live_classes SET title = ?, starts_at = ?, minutes = ?, link = ? WHERE id = ?").run(f.title, f.startsAt, f.minutes, f.link, id);
}

// A removed class is only hidden; the row is kept.
export function removeLiveClass(id: number) {
  db.prepare("UPDATE live_classes SET removed_at = ? WHERE id = ?").run(new Date().toISOString(), id);
}
