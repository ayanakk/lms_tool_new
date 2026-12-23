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
    <section className="mt-4">
      <h2 className="text-lg font-bold text-navy">Students ({everyone.length})</h2>
      {note && <p className="text-sm text-gray-500">{note}</p>}
      {everyone.length === 0 && <p className="mt-2 text-sm text-gray-500">No students are enrolled in this course.</p>}
      <div className="mt-3 space-y-3">
        {everyone.map(({ studentId, studentName, submission }) => (
          <div key={studentId} className="rounded-2xl bg-white p-5 shadow">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-navy">{studentName}</p>
              <StatusBadge status={statusOf(submission)} />
            </div>
            {submission ? (
              <>
                <p className="mt-2 text-sm text-gray-500">
                  Submitted {formatIST(submission.submittedAt)}
                  {submission.isLate && " (after the due time)"}
                </p>
                <div className="mt-1">
                  <FileLinks submission={submission} />
                </div>
                {showMarks && submission.marks !== null && (
                  <p className="mt-2 text-sm text-navy">
                    Marks: {submission.marks} / {assignment.maxMarks}
                  </p>
                )}
                {renderGrade?.(submission)}
              </>
            ) : (
              <p className="mt-2 text-sm text-gray-500">Nothing submitted yet.</p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
