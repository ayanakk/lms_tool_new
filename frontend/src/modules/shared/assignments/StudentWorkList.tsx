import { listStudentSubmissions, statusOf, type Assignment, type Submission } from "@/data/assignments";
import StatusBadge from "@/modules/shared/components/StatusBadge";
import { formatIST } from "@/modules/shared/lib/dates";
import FileLinks from "./FileLinks";

// Every student enrolled in the course, with their status and file.
// The teacher passes `renderGrade` (the grading form); the admin passes `showMarks` and a `note`.
export default function StudentWorkList({
  assignment,
  renderGrade,
  showMarks,
  note,
}: {
  assignment: Assignment;
  renderGrade?: (submission: Submission) => React.ReactNode;
  showMarks?: boolean;
  note?: string;
}) {
  const everyone = listStudentSubmissions(assignment);

  return (
    <section className="mt-6">
      <h2 className="text-lg font-bold text-ink">Students ({everyone.length})</h2>
      {note && <p className="text-sm text-muted">{note}</p>}
      {everyone.length === 0 && <p className="mt-2 text-sm text-muted">No students are enrolled in this course.</p>}
      <div className="mt-3 space-y-3">
        {everyone.map(({ studentId, studentName, submission }) => (
          <div key={studentId} className="rounded-xl border border-line bg-surface p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-ink">{studentName}</p>
              <StatusBadge status={statusOf(submission)} />
            </div>
            {submission ? (
              <>
                <p className="mt-2 text-sm text-muted">
                  Submitted {formatIST(submission.submittedAt)}
                  {submission.isLate && " (after the due time)"}
                </p>
                <div className="mt-1">
                  <FileLinks submission={submission} />
                </div>
                {showMarks && submission.marks !== null && (
                  <p className="mt-2 text-sm text-ink">
                    Marks: {submission.marks} / {assignment.maxMarks}
                  </p>
                )}
                {renderGrade?.(submission)}
              </>
            ) : (
              <p className="mt-2 text-sm text-muted">Nothing submitted yet.</p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
