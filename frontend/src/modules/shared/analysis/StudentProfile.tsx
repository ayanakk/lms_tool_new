import { getCoursesForUser } from "@/data/courses";
import type { User } from "@/data/users";
import Breadcrumbs from "@/modules/shared/components/Breadcrumbs";
import { formatIST } from "@/modules/shared/lib/dates";
import { dashboardPath } from "@/modules/shared/lib/session";
import type { Analysis, Filters } from "./access";
import AiSummary from "./AiSummary";
import AnalysisStatusBadge from "./AnalysisStatusBadge";
import FilterBar from "./FilterBar";
import ProfileTabs from "@/modules/shared/students/ProfileTabs";
import ScoreTrendChart from "./ScoreTrendChart";
import SectionChart from "./SectionChart";

const pct = (v: number | null) => (v === null ? "No data" : `${v}%`);

function Tile({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-2xl border-t-4 border-accent bg-white p-4 shadow">
      <p className="text-2xl font-bold text-navy">{value}</p>
      <p className="mt-1 text-sm text-gray-600">{label}</p>
      {note && <p className="text-xs text-gray-400">{note}</p>}
    </div>
  );
}

// One student's analysis: status with reasons, figures, two charts, section table and the AI summary.
// `studentName` is shown only to teachers and admin. A student sees "My progress".
export default function StudentProfile({
  viewer,
  studentId,
  studentName,
  analysis,
  filters,
}: {
  viewer: User;
  studentId: string;
  studentName?: string;
  analysis: Analysis;
  filters: Filters;
}) {
  const { metrics: m, result, passMark } = analysis;
  const isStaff = viewer.role !== "student";
  const title = isStaff ? studentName ?? "Student" : "My progress";
  const base = isStaff ? `/analysis/${studentId}` : "/analysis";

  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Dashboard", href: dashboardPath(viewer.role) },
          ...(isStaff ? [{ label: "Student analysis", href: "/analysis" }] : []),
          { label: title },
        ]}
      />
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold text-navy">{title}</h1>
        <AnalysisStatusBadge status={result.status} />
      </div>

      <ProfileTabs viewer={viewer} studentId={studentId} active="analysis" />

      {isStaff && <FilterBar filters={filters} courses={getCoursesForUser(viewer)} clearHref={base} />}

      <section className="mt-4 rounded-2xl bg-white p-5 shadow">
        <h2 className="text-lg font-bold text-navy">Why this status?</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-navy">
          {result.reasons.map((r) => <li key={r}>{r}</li>)}
        </ul>
        <p className="mt-3 text-xs text-gray-400">The rules and numbers behind the status are in one file: src/modules/shared/analysis/config.ts.</p>
      </section>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Tile label="Lesson completion" value={pct(m.completionPct)} note={`${m.lessonsDone} of ${m.lessonsTotal} lessons`} />
        <Tile label="Submission rate" value={pct(m.submissionRatePct)} note={`${m.submitted} of ${m.dueAssignments} assignments due`} />
        <Tile label="Average score" value={pct(m.averageScorePct)} note={`${m.gradedCount} graded assignments and exams · pass mark ${passMark}%`} />
        <Tile label="Late submissions" value={String(m.lateCount)} />
        <Tile label="Missing work" value={String(m.missingCount)} note="Due date passed, nothing submitted" />
        <Tile label="Last login" value={m.lastLoginAt ? formatIST(m.lastLoginAt) : "Not recorded"} />
      </div>

      {(m.missingTitles.length > 0 || m.lateTitles.length > 0) && (
        <section className="mt-4 rounded-2xl bg-white p-5 shadow">
          <h2 className="text-lg font-bold text-navy">Late and missing work</h2>
          {m.missingTitles.length > 0 && (
            <p className="mt-2 text-sm text-navy"><span className="font-semibold">Missing:</span> {m.missingTitles.join(", ")}</p>
          )}
          {m.lateTitles.length > 0 && (
            <p className="mt-1 text-sm text-navy"><span className="font-semibold">Submitted late:</span> {m.lateTitles.join(", ")}</p>
          )}
        </section>
      )}

      <section className="mt-4 rounded-2xl bg-white p-5 shadow">
        <h2 className="text-lg font-bold text-navy">Score trend</h2>
        {m.trend.length === 0 ? (
          <p className="mt-2 text-sm text-gray-500">No graded work yet.</p>
        ) : (
          <ScoreTrendChart points={m.trend} passMark={passMark} />
        )}
      </section>

      <section className="mt-4 rounded-2xl bg-white p-5 shadow">
        <h2 className="text-lg font-bold text-navy">Section-wise performance</h2>
        {m.sections.length === 0 ? (
          <p className="mt-2 text-sm text-gray-500">No sections to show.</p>
        ) : (
          <>
            <SectionChart sections={m.sections} />
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[32rem] text-left text-sm">
                <thead className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
                  <tr><th className="py-2 pr-3">Chart</th><th className="py-2 pr-3">Section</th><th className="py-2 pr-3">Lessons complete</th><th className="py-2">Average score</th></tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {m.sections.map((s, i) => (
                    <tr key={`${s.course}-${s.section}`}>
                      <td className="py-2 pr-3 text-gray-500">S{i + 1}</td>
                      <td className="py-2 pr-3 text-navy">{s.course}: {s.section}</td>
                      <td className="py-2 pr-3 text-gray-700">{pct(s.completionPct)}</td>
                      <td className="py-2 text-gray-700">{s.averageScorePct === null ? "No graded work" : `${s.averageScorePct}% (${s.gradedCount} graded)`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      <AiSummary studentId={studentId} analysis={analysis} filters={filters} />
    </>
  );
}
