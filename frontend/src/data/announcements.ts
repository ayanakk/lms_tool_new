// Announcements. The "who can see it" rule lives here, in one place (like courses.ts).
import "server-only";
import { db } from "./db";
import type { Role, User } from "./users";

export type Announcement = {
  id: number;
  title: string;
  body: string;
  audience: "all" | "role" | "course";
  role: Role | null;
  courseId: number | null;
  courseTitle: string | null;
  createdAt: string;
  authorName: string;
  read: boolean; // for the user who asked
};

const columns = `a.id, a.title, a.body, a.audience, a.role, a.course_id AS courseId, c.title AS courseTitle,
  a.created_at AS createdAt, u.name AS authorName`;
const from = `FROM announcements a JOIN users u ON u.id = a.created_by LEFT JOIN courses c ON c.id = a.course_id`;

// Everyone sees "all"; a role sees its own; a course announcement goes to its teacher and its enrolled students
// (students only while the course is Active). Admin sees everything, as the author.
function visibleTo(user: User): { where: string; params: string[] } {
  if (user.role === "admin") return { where: "1 = 1", params: [] };
  const course =
    user.role === "teacher"
      ? "(a.audience = 'course' AND c.teacher_id = ?)"
      : "(a.audience = 'course' AND c.status = 'active' AND a.course_id IN (SELECT course_id FROM enrollments WHERE user_id = ?))";
  return { where: `(a.audience = 'all' OR (a.audience = 'role' AND a.role = ?) OR ${course})`, params: [user.role, user.id] };
}

export function listAnnouncementsFor(user: User, limit = 50): Announcement[] {
  const { where, params } = visibleTo(user);
  const rows = db
    .prepare(
      `SELECT ${columns},
         EXISTS (SELECT 1 FROM announcement_reads r WHERE r.announcement_id = a.id AND r.user_id = ?) AS read
       ${from} WHERE ${where} ORDER BY a.id DESC LIMIT ?`,
    )
    .all(user.id, ...params, limit) as (Omit<Announcement, "read"> & { read: number })[];
  return rows.map((r) => ({ ...r, read: r.read === 1 }));
}

export function countUnread(user: User): number {
  const { where, params } = visibleTo(user);
  return (
    db
      .prepare(
        `SELECT COUNT(*) AS n ${from} WHERE ${where}
           AND NOT EXISTS (SELECT 1 FROM announcement_reads r WHERE r.announcement_id = a.id AND r.user_id = ?)`,
      )
      .get(...params, user.id) as { n: number }
  ).n;
}

export function markAllRead(user: User) {
  const { where, params } = visibleTo(user);
  db.prepare(
    `INSERT OR IGNORE INTO announcement_reads (announcement_id, user_id)
     SELECT a.id, ? ${from} WHERE ${where}`,
  ).run(user.id, ...params);
}

// All announcements for the admin's list.
export function listAllAnnouncements(): Announcement[] {
  const rows = db.prepare(`SELECT ${columns}, 1 AS read ${from} ORDER BY a.id DESC LIMIT 100`).all() as (Omit<Announcement, "read"> & { read: number })[];
  return rows.map((r) => ({ ...r, read: true }));
}

export function createAnnouncement(input: {
  title: string;
  body: string;
  audience: "all" | "role" | "course";
  role: Role | null;
  courseId: number | null;
  createdBy: string;
}) {
  db.prepare(
    "INSERT INTO announcements (title, body, audience, role, course_id, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
  ).run(input.title, input.body, input.audience, input.role, input.courseId, input.createdBy, new Date().toISOString());
}
