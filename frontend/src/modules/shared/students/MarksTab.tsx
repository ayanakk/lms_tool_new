import type { ReactNode } from "react";
import type { AssignmentMark, ExamMark } from "@/data/marks";
import { formatDateIST, formatPlainDate } from "@/modules/shared/lib/dates";
import { tableClass, theadClass } from "@/modules/shared/components/ui/table";

const round1 = (n: number) => Math.round(n * 10) / 10;
const pct = (marks: number, max: number) => `${round1((marks * 100) / max)}%`;

// Graded assignments and exam marks, one table per course, with the total and the percentage of each course.
// Course percentage = total marks / total maximum marks. (The analysis page averages each piece's own percentage instead.)
export default function MarksTab({
  courses,
  assignments,
  exams,
  rowActions,
}: {
  courses: { id: number; title: string }[];
  assignments: AssignmentMark[];
  exams: ExamMark[];
  rowActions?: (exam: ExamMark) => ReactNode; // teacher only: edit and delete buttons, passed in from the route file
}) {
  const shown = courses.filter((c) => assignments.some((a) => a.courseId === c.id) || exams.some((e) => e.courseId === c.id));
  if (shown.length === 0) return <p className="mt-4 rounded-xl border border-line bg-surface p-5 text-sm text-muted shadow-sm">No marks recorded yet.</p>;

  return (
    <div className="mt-4 space-y-4">
      {shown.map((c) => {
        const rows = [
          ...assignments.filter((a) => a.courseId === c.id).map((a) => ({ key: `a${a.id}`, type: "Assignment", name: a.title, date: formatDateIST(a.gradedAt), sort: a.gradedAt, marks: a.marks, max: a.maxMarks, exam: null as ExamMark | null })),
          ...exams.filter((e) => e.courseId === c.id).map((e) => ({ key: `e${e.id}`, type: "Exam", name: `${e.subject}: ${e.examName}`, date: formatPlainDate(e.examDate), sort: e.examDate, marks: e.marks, max: e.maxMarks, exam: e })),
        ];
        const totalMarks = rows.reduce((n, r) => n + r.marks, 0);
        const totalMax = rows.reduce((n, r) => n + r.max, 0);
        return (
          <section key={c.id} className="rounded-xl border border-line bg-surface p-5 shadow-sm">
            <h2 className="font-bold text-ink">{c.title}</h2>
            <div className="relative mt-2 overflow-x-auto">
              <table className={`min-w-[34rem] ${tableClass}`}>
                <thead className={theadClass}>
                  <tr><th className="py-2 pr-3">Type</th><th className="py-2 pr-3">Name</th><th className="py-2 pr-3">Date</th><th className="py-2 pr-3">Marks</th><th className="py-2 pr-3">%</th>{rowActions && <th className="py-2"><span className="sr-only">Actions</span></th>}</tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map((r) => (
                    <tr key={r.key} className="align-top">
                      <td className="py-2 pr-3 text-muted">{r.type}</td>
                      <td className="py-2 pr-3 text-ink">{r.name}</td>
                      <td className="whitespace-nowrap py-2 pr-3 text-ink">{r.date}</td>
                      <td className="py-2 pr-3 text-ink">{r.marks} / {r.max}</td>
                      <td className="py-2 pr-3 text-ink">{pct(r.marks, r.max)}</td>
                      {rowActions && <td className="py-2">{r.exam && rowActions(r.exam)}</td>}
                    </tr>
                  ))}
                </tbody>
                <tfoot className="border-t-2 border-line font-semibold text-ink">
                  <tr><td className="py-2 pr-3" colSpan={3}>Total</td><td className="py-2 pr-3">{round1(totalMarks)} / {round1(totalMax)}</td><td className="py-2 pr-3">{pct(totalMarks, totalMax)}</td>{rowActions && <td />}</tr>
                </tfoot>
              </table>
            </div>
          </section>
        );
      })}
    </div>
  );
}
