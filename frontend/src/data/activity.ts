// The activity log: who did what, and when. Callers pass only short plain text (names, titles, counts) - never a password.
import "server-only";
import { db } from "./db";
import type { Role } from "./users";

export type Actor = { id: string; name: string; role: Role };
export type ActivityEntry = { id: number; at: string; userName: string; role: string; action: string; detail: string };

// A failed log write must never break the real action (like a login), so it is only reported to the server console.
export function logActivity(actor: Actor | null, action: string, detail = "") {
  try {
    db.prepare("INSERT INTO activity_log (at, user_id, user_name, role, action, detail) VALUES (?, ?, ?, ?, ?, ?)").run(
      new Date().toISOString(),
      actor?.id ?? null,
      actor?.name ?? "Not logged in",
      actor?.role ?? "-",
      action.slice(0, 100),
      detail.slice(0, 500),
    );
  } catch (error) {
    console.error("Could not write the activity log:", error);
  }
}

export type ActivityQuery = { search: string; role: string; page: number; pageSize: number };

export function listActivity(q: ActivityQuery): { entries: ActivityEntry[]; total: number; page: number } {
  const where: string[] = [];
  const params: (string | number)[] = [];
  if (q.search) {
    const like = `%${q.search.replace(/[\\%_]/g, "\\$&")}%`;
    where.push("(user_name LIKE ? ESCAPE '\\' OR action LIKE ? ESCAPE '\\' OR detail LIKE ? ESCAPE '\\')");
    params.push(like, like, like);
  }
  if (q.role) {
    where.push("role = ?");
    params.push(q.role);
  }
  const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const total = (db.prepare(`SELECT COUNT(*) AS n FROM activity_log ${clause}`).get(...params) as { n: number }).n;
  const page = Math.min(Math.max(1, q.page), Math.max(1, Math.ceil(total / q.pageSize)));
  const rows = db
    .prepare(
      `SELECT id, at, user_name AS userName, role, action, detail FROM activity_log ${clause}
       ORDER BY id DESC LIMIT ? OFFSET ?`,
    )
    .all(...params, q.pageSize, (page - 1) * q.pageSize) as ActivityEntry[];
  return { entries: rows.map((r) => ({ ...r })), total, page };
}
