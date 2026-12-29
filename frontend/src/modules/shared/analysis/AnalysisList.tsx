import Link from "next/link";
import { listStudentsInCourses } from "@/data/analysis";
import { listBatches } from "@/data/batches";
import { getCoursesForUser } from "@/data/courses";
import type { User } from "@/data/users";
import Breadcrumbs from "@/modules/shared/components/Breadcrumbs";
import { dashboardPath } from "@/modules/shared/lib/session";
import { analyse, type Filters } from "./access";
import AnalysisStatusBadge from "./AnalysisStatusBadge";
import FilterBar from "./FilterBar";
import { STATUS_ORDER } from "./status";
import { buttonStyle } from "@/modules/shared/components/formStyles";

const pct = (v: number | null) => (v === null ? "–" : `${v}%`);

// Teacher: students of their own courses. Admin: everyone, with a batch filter too. (A student never sees this page.)
export default function AnalysisList({ viewer, filters }: { viewer: User; filters: Filters }) {
  const courses = getCoursesForUser(viewer); // teacher: own courses only
  const scoped = filters.courseId ? courses.filter((c) => c.id === filters.courseId) : courses;
  const students = listStudentsInCourses(scoped.map((c) => c.id), filters.batchId);

  const rows = students
    .map((s) => ({ s, a: analyse(viewer, s.id, filters) }))
    .filter((r): r is { s: (typeof students)[number]; a: NonNullable<ReturnType<typeof analyse>> } => r.a !== null)
    .sort((x, y) => STATUS_ORDER[x.a.result.status] - STATUS_ORDER[y.a.result.status] || x.s.name.localeCompare(y.s.name));

  const query = new URLSearchParams();
  if (filters.courseId) query.set("course", String(filters.courseId));
  if (filters.from) query.set("from", filters.from);
  if (filters.to) query.set("to", filters.to);
  const suffix = query.size ? `?${query}` : "";
  const counts = rows.reduce<Record<string, number>>((acc, r) => ({ ...acc, [r.a.result.status]: (acc[r.a.result.status] ?? 0) + 1 }), {});

  return (
    <>
      <Breadcrumbs items={[{ label: "Dashboard", href: dashboardPath(viewer.role) }, { label: "Student analysis" }]} />
      <h1 className="text-2xl font-bold text-navy">Student analysis</h1>
      <p className="mt-1 text-sm text-gray-600">
        {viewer.role === "teacher" ? "Students of your own courses." : "All students."} At Risk and Needs Attention come first.
      </p>
      <FilterBar
        filters={filters}
        courses={courses}
        batches={viewer.role === "admin" ? listBatches().map((b) => ({ id: b.id, name: b.name })) : undefined}
        clearHref="/analysis"
      />

      <p className="mt-4 text-sm text-gray-600">
        {rows.length} student{rows.length === 1 ? "" : "s"}
        {rows.length > 0 && ` · ${Object.entries(counts).map(([k, v]) => `${v} ${k}`).join(" · ")}`}
      </p>
      <div className="mt-2 relative overflow-x-auto rounded-2xl bg-white shadow">
        <table className="w-full min-w-[44rem] text-left text-sm">
          <thead className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-4 py-3">Student</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Lessons</th>
              <th className="px-4 py-3">Submitted</th><th className="px-4 py-3">Average</th><th className="px-4 py-3">Late</th><th className="px-4 py-3">Missing</th>
              <th className="px-4 py-3"><span className="sr-only">Open</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map(({ s, a }) => (
              <tr key={s.id}>
                <td className="px-4 py-3 font-medium text-navy">
                  <Link href={`/analysis/${s.id}${suffix}`} className="hover:text-accent hover:underline">{s.name}</Link>
                </td>
                <td className="px-4 py-3"><AnalysisStatusBadge status={a.result.status} /></td>
                <td className="px-4 py-3 text-gray-700">{pct(a.metrics.completionPct)}</td>
                <td className="px-4 py-3 text-gray-700">{pct(a.metrics.submissionRatePct)}</td>
                <td className="px-4 py-3 text-gray-700">{pct(a.metrics.averageScorePct)}</td>
                <td className="px-4 py-3 text-gray-700">{a.metrics.lateCount}</td>
                <td className="px-4 py-3 text-gray-700">{a.metrics.missingCount}</td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/analysis/${s.id}${suffix}`} className={buttonStyle("normal", true)}>Open</Link>
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">No students match.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
