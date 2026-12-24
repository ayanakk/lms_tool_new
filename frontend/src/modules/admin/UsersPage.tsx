import Link from "next/link";
import { listUsers, type Role, type UserQuery, type UserSort, type UserStatus, USER_SORT_COLUMNS } from "@/data/users";
import { formatDateIST } from "@/modules/shared/lib/dates";
import { inputClass } from "@/modules/shared/components/formStyles";
import SiteAdminFrame from "./SiteAdminFrame";
import { RoleBadge, UserStatusBadge } from "./UserBadges";

const PAGE_SIZE = 10;
type Params = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

// Turns the address (?q=...&role=...) into a safe query. Anything unexpected falls back to a default.
function readQuery(params: Params): UserQuery {
  const role = first(params.role);
  const status = first(params.status);
  const sort = first(params.sort);
  return {
    search: first(params.q).trim().slice(0, 100),
    role: ["admin", "teacher", "student"].includes(role) ? (role as Role) : "",
    status: ["active", "suspended"].includes(status) ? (status as UserStatus) : "",
    sort: sort in USER_SORT_COLUMNS ? (sort as UserSort) : "name",
    dir: first(params.dir) === "desc" ? "desc" : "asc",
    page: Math.max(1, Number.parseInt(first(params.page), 10) || 1),
    pageSize: PAGE_SIZE,
  };
}

// Builds a link that keeps the current search, filters and sorting.
function link(query: UserQuery, changes: Partial<Record<"sort" | "dir" | "page", string>>): string {
  const p = new URLSearchParams();
  if (query.search) p.set("q", query.search);
  if (query.role) p.set("role", query.role);
  if (query.status) p.set("status", query.status);
  p.set("sort", changes.sort ?? query.sort);
  p.set("dir", changes.dir ?? query.dir);
  if (changes.page && changes.page !== "1") p.set("page", changes.page);
  return `/admin/site-administration/users?${p.toString()}`;
}

const columns: { key: UserSort; label: string }[] = [
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "role", label: "Role" },
  { key: "status", label: "Status" },
  { key: "created", label: "Created" },
];

export default function UsersPage({ params }: { params: Params }) {
  const query = readQuery(params);
  const { users, total, page } = listUsers(query);
  const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const filtering = !!(query.search || query.role || query.status);
  const notice = first(params.notice) === "created" ? "User created." : "";

  return (
    <SiteAdminFrame crumbs={[{ label: "Users" }]}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-navy">Users</h2>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/site-administration/bulk-upload"
            className="rounded-lg border border-navy px-4 py-2 text-sm font-semibold text-navy hover:bg-gray-50"
          >
            Upload CSV
          </Link>
          <Link
            href="/admin/site-administration/users/new"
            className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-dark"
          >
            Add user
          </Link>
        </div>
      </div>

      {notice && (
        <p role="status" className="mt-3 rounded-lg border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-800">
          {notice}
        </p>
      )}

      {/* Search and filters: a normal GET form, so it also works without JavaScript */}
      <form method="get" className="mt-4 grid gap-3 rounded-2xl bg-white p-4 shadow sm:grid-cols-2 lg:grid-cols-[1fr_10rem_10rem_auto]">
        <input type="hidden" name="sort" value={query.sort} />
        <input type="hidden" name="dir" value={query.dir} />
        <div>
          <label htmlFor="q" className="mb-1 block text-xs font-semibold text-gray-600">Search name or email</label>
          <input id="q" name="q" defaultValue={query.search} maxLength={100} className={inputClass} />
        </div>
        <div>
          <label htmlFor="role" className="mb-1 block text-xs font-semibold text-gray-600">Role</label>
          <select id="role" name="role" defaultValue={query.role} className={inputClass}>
            <option value="">All roles</option>
            <option value="admin">Admin</option>
            <option value="teacher">Teacher</option>
            <option value="student">Student</option>
          </select>
        </div>
        <div>
          <label htmlFor="status" className="mb-1 block text-xs font-semibold text-gray-600">Status</label>
          <select id="status" name="status" defaultValue={query.status} className={inputClass}>
            <option value="">All</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
        <div className="flex items-end gap-3">
          <button className="rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-navy/90">Apply</button>
          {filtering && (
            <Link href="/admin/site-administration/users" className="py-2 text-sm font-semibold text-accent hover:underline">
              Clear
            </Link>
          )}
        </div>
      </form>

      <div className="mt-4 overflow-x-auto rounded-2xl bg-white shadow">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
            <tr>
              {columns.map((c) => {
                const active = query.sort === c.key;
                const nextDir = active && query.dir === "asc" ? "desc" : "asc";
                return (
                  <th key={c.key} className="px-4 py-3" aria-sort={active ? (query.dir === "asc" ? "ascending" : "descending") : "none"}>
                    <Link href={link(query, { sort: c.key, dir: nextDir, page: "1" })} className="hover:text-accent">
                      {c.label}
                      {active && <span aria-hidden> {query.dir === "asc" ? "▲" : "▼"}</span>}
                    </Link>
                  </th>
                );
              })}
              <th className="px-4 py-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3 font-medium text-navy">
                  <Link href={`/admin/site-administration/users/${u.id}`} className="hover:text-accent hover:underline">
                    {u.name}
                  </Link>
                </td>
                <td className="px-4 py-3 text-gray-600">{u.email}</td>
                <td className="px-4 py-3"><RoleBadge role={u.role} /></td>
                <td className="px-4 py-3"><UserStatusBadge status={u.status} /></td>
                <td className="whitespace-nowrap px-4 py-3 text-gray-600">{formatDateIST(u.createdAt)}</td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/admin/site-administration/users/${u.id}`} className="font-semibold text-accent hover:underline">
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                  {filtering ? "No users match your search or filters." : "There are no users yet."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-gray-600">
        <p>
          {total === 0 ? "No users" : `Showing ${(page - 1) * PAGE_SIZE + 1}–${Math.min(page * PAGE_SIZE, total)} of ${total} users`}
        </p>
        {lastPage > 1 && (
          <nav aria-label="Pages" className="flex flex-wrap items-center gap-1">
            {page > 1 && (
              <Link href={link(query, { page: String(page - 1) })} className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 font-semibold text-navy hover:bg-gray-50">
                Previous
              </Link>
            )}
            {Array.from({ length: lastPage }, (_, i) => i + 1).map((n) => (
              <Link
                key={n}
                href={link(query, { page: String(n) })}
                aria-current={n === page ? "page" : undefined}
                className={`rounded-lg border px-3 py-1.5 font-semibold ${
                  n === page ? "border-accent bg-accent text-white" : "border-gray-300 bg-white text-navy hover:bg-gray-50"
                }`}
              >
                {n}
              </Link>
            ))}
            {page < lastPage && (
              <Link href={link(query, { page: String(page + 1) })} className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 font-semibold text-navy hover:bg-gray-50">
                Next
              </Link>
            )}
          </nav>
        )}
      </div>
    </SiteAdminFrame>
  );
}
