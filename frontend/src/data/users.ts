// All user queries. Data access lives in src/data so Moodle can replace it later.
import "server-only";
import { db } from "./db";

export type Role = "admin" | "teacher" | "student";
export type UserStatus = "active" | "suspended";

export type User = {
  id: string;
  name: string; // full name, kept in step with firstName + lastName
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  role: Role;
  status: UserStatus;
  forcePasswordChange: boolean;
  createdAt: string; // UTC
  passwordHash: string; // bcrypt hash, never the plain password
};

export type UserListItem = Omit<User, "passwordHash">;

const listColumns = `id, name, first_name AS firstName, last_name AS lastName, email, phone, role, status,
  force_password_change AS forcePasswordChange, created_at AS createdAt`;
const columns = `${listColumns}, password_hash AS passwordHash`;

type Row = Omit<User, "forcePasswordChange"> & { forcePasswordChange: number };
const toUser = (row: Row): User => ({ ...row, forcePasswordChange: row.forcePasswordChange === 1 });

export function findUserByEmail(email: string): User | undefined {
  const row = db.prepare(`SELECT ${columns} FROM users WHERE email = ?`).get(email.trim().toLowerCase()) as Row | undefined;
  return row && toUser(row);
}

export function findUserById(id: string): User | undefined {
  const row = db.prepare(`SELECT ${columns} FROM users WHERE id = ?`).get(id) as Row | undefined;
  return row && toUser(row);
}

// ---------- the users list (Site Administration) ----------

// One user for the admin pages. The password hash is never loaded.
export function getUserListItem(id: string): UserListItem | undefined {
  const row = db.prepare(`SELECT ${listColumns} FROM users WHERE id = ?`).get(id) as Row | undefined;
  if (!row) return undefined;
  const { forcePasswordChange, ...rest } = row;
  return { ...rest, forcePasswordChange: forcePasswordChange === 1 };
}

// Only these sort keys are allowed, so user input never goes into the SQL text.
export const USER_SORT_COLUMNS = {
  name: "name COLLATE NOCASE",
  email: "email COLLATE NOCASE",
  role: "role",
  status: "status",
  created: "created_at",
} as const;
export type UserSort = keyof typeof USER_SORT_COLUMNS;

export type UserQuery = {
  search: string;
  role: Role | "";
  status: UserStatus | "";
  sort: UserSort;
  dir: "asc" | "desc";
  page: number; // starts at 1
  pageSize: number;
};

export function listUsers(query: UserQuery): { users: UserListItem[]; total: number; page: number } {
  const where: string[] = [];
  const params: string[] = [];
  if (query.search) {
    // Escape % and _ so they are searched as normal characters.
    const like = `%${query.search.replace(/[\\%_]/g, "\\$&")}%`;
    where.push("(name LIKE ? ESCAPE '\\' OR email LIKE ? ESCAPE '\\')");
    params.push(like, like);
  }
  if (query.role) {
    where.push("role = ?");
    params.push(query.role);
  }
  if (query.status) {
    where.push("status = ?");
    params.push(query.status);
  }
  const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const total = (db.prepare(`SELECT COUNT(*) AS n FROM users ${clause}`).get(...params) as { n: number }).n;
  const lastPage = Math.max(1, Math.ceil(total / query.pageSize));
  const page = Math.min(Math.max(1, query.page), lastPage);

  const direction = query.dir === "desc" ? "DESC" : "ASC";
  const rows = db
    .prepare(
      `SELECT ${listColumns} FROM users ${clause}
       ORDER BY ${USER_SORT_COLUMNS[query.sort]} ${direction}, id LIMIT ? OFFSET ?`,
    )
    .all(...params, query.pageSize, (page - 1) * query.pageSize) as Row[];
  return { users: rows.map(({ forcePasswordChange, ...rest }) => ({ ...rest, forcePasswordChange: forcePasswordChange === 1 })), total, page };
}

// ---------- changes ----------

export function isEmailTaken(email: string, exceptUserId?: string): boolean {
  const row = db.prepare("SELECT id FROM users WHERE email = ? AND id <> ?").get(email.trim().toLowerCase(), exceptUserId ?? "") as
    | { id: string }
    | undefined;
  return !!row;
}

// Returns the id of the new user.
export function createUser(input: {
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  role: Role;
  passwordHash: string;
  suspended: boolean;
  forcePasswordChange: boolean;
}): string {
  const id = crypto.randomUUID();
  db.prepare(
    `INSERT INTO users (id, name, first_name, last_name, email, phone, role, password_hash, status, force_password_change, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    id,
    `${input.firstName} ${input.lastName}`,
    input.firstName,
    input.lastName,
    input.email.trim().toLowerCase(),
    input.phone,
    input.role,
    input.passwordHash,
    input.suspended ? "suspended" : "active",
    input.forcePasswordChange ? 1 : 0,
    new Date().toISOString(),
  );
  return id;
}

export function updateUserDetails(id: string, input: { firstName: string; lastName: string; email: string; phone: string | null }) {
  db.prepare("UPDATE users SET name = ?, first_name = ?, last_name = ?, email = ?, phone = ? WHERE id = ?").run(
    `${input.firstName} ${input.lastName}`,
    input.firstName,
    input.lastName,
    input.email.trim().toLowerCase(),
    input.phone,
    id,
  );
}

export function setUserPassword(id: string, passwordHash: string, forcePasswordChange: boolean) {
  db.prepare("UPDATE users SET password_hash = ?, force_password_change = ? WHERE id = ?").run(passwordHash, forcePasswordChange ? 1 : 0, id);
}

export function recordLogin(id: string) {
  db.prepare("UPDATE users SET last_login_at = ? WHERE id = ?").run(new Date().toISOString(), id);
}

export function setUserStatus(id: string, status: UserStatus) {
  db.prepare("UPDATE users SET status = ? WHERE id = ?").run(status, id);
}

// Bulk upload: creates many students in one transaction (all or none). They must change their password at the first login.
export function createStudents(students: { firstName: string; lastName: string; email: string; phone: string | null; passwordHash: string }[]): string[] {
  const insert = db.prepare(
    `INSERT INTO users (id, name, first_name, last_name, email, phone, role, password_hash, status, force_password_change, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 'student', ?, 'active', 1, ?)`,
  );
  const now = new Date().toISOString();
  const ids: string[] = [];
  db.exec("BEGIN");
  try {
    for (const s of students) {
      const id = crypto.randomUUID();
      insert.run(id, `${s.firstName} ${s.lastName}`, s.firstName, s.lastName, s.email.trim().toLowerCase(), s.phone, s.passwordHash, now);
      ids.push(id);
    }
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
  return ids;
}

// Step 8: a student changing their own phone number (or the admin, from the profile page).
export function setUserPhone(id: string, phone: string | null) {
  db.prepare("UPDATE users SET phone = ? WHERE id = ?").run(phone, id);
}
