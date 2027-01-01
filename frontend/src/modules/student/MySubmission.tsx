import { getSubmission, statusOf, type Assignment } from "@/data/assignments";
import { getSettings } from "@/data/settings";
import type { User } from "@/data/users";
import FileLinks from "@/modules/shared/assignments/FileLinks";
import StatusBadge from "@/modules/shared/components/StatusBadge";
import { formatIST } from "@/modules/shared/lib/dates";
import SubmitForm from "./SubmitForm";

// The student's own work on one assignment: status, file, marks, feedback, and the upload form.
export default function MySubmission({ user, assignment }: { user: User; assignment: Assignment }) {
  const passing = getSettings().passingPercentage;
  const mine = getSubmission(assignment.id, user.id); // only this student's own submission is ever loaded

  return (
    <div className="min-w-0 break-words rounded-xl border border-line bg-surface p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-ink">Your submission</h2>
        <StatusBadge status={statusOf(mine)} />
      </div>
      {mine ? (
        <>
          <p className="mt-2 text-sm text-muted">
            Submitted {formatIST(mine.submittedAt)}
            {mine.isLate && " (after the due time)"}
          </p>
          <div className="mt-2">
            <FileLinks submission={mine} />
          </div>
          {mine.marks !== null && (
            <div className="mt-4 rounded-lg bg-subtle p-4">
              <p className="text-lg font-bold text-ink">
                Marks: {mine.marks} / {assignment.maxMarks}
              </p>
              <p className="text-sm text-muted">
                {Math.round((mine.marks * 10000) / assignment.maxMarks) / 100}% ·{" "}
                <span className="font-semibold">{(mine.marks * 100) / assignment.maxMarks >= passing ? "Passed" : "Not passed"}</span> (pass mark {passing}%)
              </p>
              <p className="mt-2 text-sm font-semibold text-muted">Feedback</p>
              <p className="whitespace-pre-wrap text-ink">{mine.feedback || "No written feedback."}</p>
            </div>
          )}
        </>
      ) : (
        <p className="mt-2 text-sm text-muted">You have not submitted anything yet.</p>
      )}
      {mine?.marks == null ? (
        <SubmitForm assignmentId={assignment.id} hasSubmitted={!!mine} />
      ) : (
        <p className="mt-4 text-sm text-muted">This work is graded, so it can no longer be replaced.</p>
      )}
    </div>
  );
}
