import Link from "next/link";
import { getCoursesForUser } from "@/data/courses";
import type { User } from "@/data/users";
import { getSettings } from "@/data/settings";
import { inputClass } from "@/modules/shared/components/formStyles";
import { readReport, REPORT_TYPES, runReport } from "./reportQuery";
import SiteAdminFrame from "./SiteAdminFrame";

const SHOWN = 200;
type Params = Record<string, string | string[] | undefined>;

export default function ReportsPage({ admin, params }: { admin: User; params: Params }) {
  const q = readReport(params);
  const report = runReport(q, SHOWN);
  const courses = getCoursesForUser(admin);
  const passing = getSettings().passingPercentage;

  // The same filters in the address, for the Export button.
  const exportQuery = new URLSearchParams({ type: q.type });
  if (q.search) exportQuery.set("q", q.search);
  if (q.type === "users") { if (q.role) exportQuery.set("role", q.role); if (q.status) exportQuery.set("status", q.status); }
  if (q.type !== "users" && q.courseId) exportQuery.set("course", String(q.courseId));
  if (q.type === "grades" && q.result) exportQuery.set("result", q.result);

  return (
    <SiteAdminFrame active="reports" crumbs={[{ label: "Reports" }]}>
      <h2 className="text-lg font-bold text-navy">Reports</h2>

      <form method="get" className="mt-4 grid gap-3 rounded-2xl bg-white p-4 shadow sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="type" className="mb-1 block text-xs font-semibold text-gray-600">Report</label>
          <select id="type" name="type" defaultValue={q.type} className={inputClass}>
            {REPORT_TYPES.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="q" className="mb-1 block text-xs font-semibold text-gray-600">Search name or email</label>
          <input id="q" name="q" defaultValue={q.search} maxLength={100} className={inputClass} />
        </div>
        {q.type === "users" && (
          <>
            <div>
              <label htmlFor="role" className="mb-1 block text-xs font-semibold text-gray-600">Role</label>
              <select id="role" name="role" defaultValue={q.role} className={inputClass}>
                <option value="">All roles</option><option value="admin">Admin</option><option value="teacher">Teacher</option><option value="student">Student</option>
              </select>
            </div>
            <div>
              <label htmlFor="status" className="mb-1 block text-xs font-semibold text-gray-600">Status</label>
              <select id="status" name="status" defaultValue={q.status} className={inputClass}>
                <option value="">All</option><option value="active">Active</option><option value="suspended">Suspended</option>
              </select>
            </div>
          </>
        )}
        {q.type !== "users" && (
          <div>
            <label htmlFor="course" className="mb-1 block text-xs font-semibold text-gray-600">Course</label>
            <select id="course" name="course" defaultValue={q.courseId ? String(q.courseId) : ""} className={inputClass}>
              <option value="">All courses</option>
              {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>
        )}
        {q.type === "grades" && (
          <div>
            <label htmlFor="result" className="mb-1 block text-xs font-semibold text-gray-600">Show</label>
            <select id="result" name="result" defaultValue={q.result} className={inputClass}>
              <option value="">Everything</option><option value="graded">Graded</option><option value="waiting">Waiting to be graded</option>
              <option value="late">Late submissions</option><option value="passed">Passed (≥ {passing}%)</option><option value="failed">Failed (&lt; {passing}%)</option>
            </select>
          </div>
        )}
        <div className="flex items-end gap-3 lg:col-span-4">
          <button className="rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-navy/90">Apply</button>
          <Link href="/admin/site-administration/reports" className="py-2 text-sm font-semibold text-accent hover:underline">Clear</Link>
          <a href={`/admin/site-administration/reports/export?${exportQuery}`} className="ml-auto rounded-lg border border-navy px-4 py-2 text-sm font-semibold text-navy hover:bg-gray-50">
            Export CSV
          </a>
        </div>
      </form>

      <p className="mt-4 text-sm text-gray-600">
        {report.total === 0 ? "No rows." : `Showing ${Math.min(SHOWN, report.total)} of ${report.total} rows.`}
        {report.total > SHOWN && " The CSV export contains all of them."}
      </p>
      <div className="mt-2 overflow-x-auto rounded-2xl bg-white shadow">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
            <tr>{report.columns.map((c) => <th key={c} className="px-4 py-3">{c}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {report.rows.map((row, i) => (
              <tr key={i}>{row.map((value, j) => <td key={j} className="px-4 py-2 text-gray-700">{value}</td>)}</tr>
            ))}
            {report.rows.length === 0 && (
              <tr><td colSpan={report.columns.length} className="px-4 py-8 text-center text-gray-500">Nothing matches these filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-gray-400">Dates in reports are UTC. Pass mark: {passing}% (Settings).</p>
    </SiteAdminFrame>
  );
}
