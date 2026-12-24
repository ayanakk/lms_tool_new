import Link from "next/link";
import { listActivity } from "@/data/activity";
import { inputClass } from "@/modules/shared/components/formStyles";
import { formatIST } from "@/modules/shared/lib/dates";
import { RoleBadge } from "./UserBadges";
import SiteAdminFrame from "./SiteAdminFrame";

const PAGE_SIZE = 25;
type Params = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default function ActivityPage({ params }: { params: Params }) {
  const search = first(params.q).trim().slice(0, 100);
  const role = ["admin", "teacher", "student"].includes(first(params.role)) ? first(params.role) : "";
  const { entries, total, page } = listActivity({ search, role, page: Math.max(1, Number.parseInt(first(params.page), 10) || 1), pageSize: PAGE_SIZE });
  const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const link = (n: number) => {
    const p = new URLSearchParams();
    if (search) p.set("q", search);
    if (role) p.set("role", role);
    if (n > 1) p.set("page", String(n));
    return `/admin/site-administration/activity?${p}`;
  };

  return (
    <SiteAdminFrame active="activity" crumbs={[{ label: "Activity log" }]}>
      <h2 className="text-lg font-bold text-navy">Activity log</h2>
      <p className="text-sm text-gray-500">Logins and the main actions of admins, teachers and students. Newest first. Passwords are never recorded.</p>
      <form method="get" className="mt-4 grid gap-3 rounded-2xl bg-white p-4 shadow sm:grid-cols-[1fr_10rem_auto]">
        <div>
          <label htmlFor="q" className="mb-1 block text-xs font-semibold text-gray-600">Search who, action or details</label>
          <input id="q" name="q" defaultValue={search} maxLength={100} className={inputClass} />
        </div>
        <div>
          <label htmlFor="role" className="mb-1 block text-xs font-semibold text-gray-600">Role</label>
          <select id="role" name="role" defaultValue={role} className={inputClass}>
            <option value="">All roles</option><option value="admin">Admin</option><option value="teacher">Teacher</option><option value="student">Student</option>
          </select>
        </div>
        <div className="flex items-end gap-3">
          <button className="rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-navy/90">Apply</button>
          {(search || role) && <Link href="/admin/site-administration/activity" className="py-2 text-sm font-semibold text-accent hover:underline">Clear</Link>}
        </div>
      </form>

      <div className="mt-4 overflow-x-auto rounded-2xl bg-white shadow">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
            <tr><th className="px-4 py-3">When</th><th className="px-4 py-3">Who</th><th className="px-4 py-3">Action</th><th className="px-4 py-3">Details</th></tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {entries.map((e) => (
              <tr key={e.id}>
                <td className="whitespace-nowrap px-4 py-2 text-gray-600">{formatIST(e.at)}</td>
                <td className="px-4 py-2 text-navy">
                  {e.userName} {e.role !== "-" && <RoleBadge role={e.role as "admin" | "teacher" | "student"} />}
                </td>
                <td className="px-4 py-2 font-medium text-navy">{e.action}</td>
                <td className="px-4 py-2 text-gray-600">{e.detail}</td>
              </tr>
            ))}
            {entries.length === 0 && <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-500">No activity found.</td></tr>}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-gray-600">
        <p>{total === 0 ? "No entries" : `Page ${page} of ${lastPage} · ${total} entries`}</p>
        <div className="flex gap-2">
          {page > 1 && <Link href={link(page - 1)} className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 font-semibold text-navy hover:bg-gray-50">Newer</Link>}
          {page < lastPage && <Link href={link(page + 1)} className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 font-semibold text-navy hover:bg-gray-50">Older</Link>}
        </div>
      </div>
    </SiteAdminFrame>
  );
}
