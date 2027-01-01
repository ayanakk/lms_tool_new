import { getCoursesForUser } from "@/data/courses";
import type { User } from "@/data/users";
import Breadcrumbs from "@/modules/shared/components/Breadcrumbs";
import { formatIST } from "@/modules/shared/lib/dates";
import { dashboardPath } from "@/modules/shared/lib/session";
import type { Analysis, Filters } from "./access";
import AiSummary from "./AiSummary";
import AnalysisStatusBadge from "./AnalysisStatusBadge";
import FilterBar from "./FilterBar";
import StatCard from "@/modules/shared/components/ui/StatCard";
import ProfileTabs from "@/modules/shared/students/ProfileTabs";
import ScoreTrendChart from "./ScoreTrendChart";
import SectionChart from "./SectionChart";
import { tableClass, theadClass } from "@/modules/shared/components/ui/table";

const pct = (v: number | null) => (v === null ? "No data" : `${v}%`);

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
        <h1 className="break-words text-2xl font-bold text-ink">{title}</h1>
        <AnalysisStatusBadge status={result.status} />
      </div>

      <ProfileTabs viewer={viewer} studentId={studentId} active="analysis" />

      {isStaff && <FilterBar filters={filters} courses={getCoursesForUser(viewer)} clearHref={base} />}

      <section className="mt-4 rounded-xl border border-line bg-surface p-5 shadow-sm">
        <h2 className="font-bold text-ink">Why this status?</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink">
          {result.reasons.map((r) => <li key={r}>{r}</li>)}
        </ul>
      </section>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard icon="lessons" tint="bg-accent/10 text-accent" label="Lesson completion" value={pct(m.completionPct)} note={`${m.lessonsDone} of ${m.lessonsTotal} lessons`} />
        <StatCard icon="upload" tint="bg-blue-100 text-blue-700" label="Submission rate" value={pct(m.submissionRatePct)} note={`${m.submitted} of ${m.dueAssignments} assignments due`} />
        <StatCard icon="progress" tint="bg-ink/5 text-ink" label="Average score" value={pct(m.averageScorePct)} note={`${m.gradedCount} graded assignments and exams · pass mark ${passMark}%`} />
        <StatCard icon="assignments" tint="bg-orange/15 text-orange" label="Late submissions" value={m.lateCount} />
        <StatCard icon="notes" tint="bg-accent/10 text-danger" label="Missing work" value={m.missingCount} note="Due date passed, nothing submitted" />
        <StatCard icon="profile" tint="bg-green-100 text-green-700" label="Last login" value={m.lastLoginAt ? formatIST(m.lastLoginAt) : "Not recorded"} />
      </div>

      {(m.missingTitles.length > 0 || m.lateTitles.length > 0) && (
        <section className="mt-4 rounded-xl border border-line bg-surface p-5 shadow-sm">
          <h2 className="font-bold text-ink">Late and missing work</h2>
          {m.missingTitles.length > 0 && (
            <p className="mt-2 text-sm text-ink"><span className="font-semibold">Missing:</span> {m.missingTitles.join(", ")}</p>
          )}
          {m.lateTitles.length > 0 && (
            <p className="mt-1 text-sm text-ink"><span className="font-semibold">Submitted late:</span> {m.lateTitles.join(", ")}</p>
          )}
        </section>
      )}

      <section className="mt-4 rounded-xl border border-line bg-surface p-5 shadow-sm">
        <h2 className="font-bold text-ink">Score trend</h2>
        {m.trend.length === 0 ? (
          <p className="mt-2 text-sm text-muted">No graded work yet.</p>
        ) : (
          <ScoreTrendChart points={m.trend} passMark={passMark} />
        )}
      </section>

      <section className="mt-4 rounded-xl border border-line bg-surface p-5 shadow-sm">
        <h2 className="font-bold text-ink">Section-wise performance</h2>
        {m.sections.length === 0 ? (
          <p className="mt-2 text-sm text-muted">No sections to show.</p>
        ) : (
          <>
            <SectionChart sections={m.sections} />
            <div className="relative mt-3 overflow-x-auto">
              <table className={`min-w-[32rem] ${tableClass}`}>
                <thead className={theadClass}>
                  <tr><th className="py-2 pr-3">Chart</th><th className="py-2 pr-3">Section</th><th className="py-2 pr-3">Lessons complete</th><th className="py-2">Average score</th></tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {m.sections.map((s, i) => (
                    <tr key={`${s.course}-${s.section}`}>
                      <td className="py-2 pr-3 text-muted">S{i + 1}</td>
                      <td className="py-2 pr-3 text-ink">{s.course}: {s.section}</td>
                      <td className="py-2 pr-3 text-ink">{pct(s.completionPct)}</td>
                      <td className="py-2 text-ink">{s.averageScorePct === null ? "No graded work" : `${s.averageScorePct}% (${s.gradedCount} graded)`}</td>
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
