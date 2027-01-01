import { getStoredSummary } from "@/data/analysis";
import { formatIST } from "@/modules/shared/lib/dates";
import type { Analysis, Filters } from "./access";
import { aiConfig } from "./ai";
import GenerateSummaryForm from "./GenerateSummaryForm";

// The AI summary card. It never invents text: not set up -> says so; not enough data -> says so.
export default function AiSummary({ studentId, analysis, filters }: { studentId: string; analysis: Analysis; filters: Filters }) {
  const configured = !!aiConfig();
  const stored = getStoredSummary(studentId, analysis.scopeKey);
  const notEnough = analysis.result.status === "Not Enough Data";

  return (
    <section className="mt-4 rounded-xl border border-line bg-surface p-5 shadow-sm">
      <h2 className="font-bold text-ink">AI summary and revision suggestions</h2>
      {!configured ? (
        <p className="mt-2 text-sm text-muted">AI summary is not available yet.</p>
      ) : notEnough ? (
        <p className="mt-2 text-sm text-muted">There is not enough recorded work yet for a summary.</p>
      ) : (
        <>
          {stored ? (
            <>
              <p className="mt-2 whitespace-pre-wrap text-sm text-ink">{stored.summary}</p>
              <p className="mt-2 text-xs text-muted">
                Written by an AI model ({stored.model}) on {formatIST(stored.createdAt)} from the figures on this page as they were then. It can make mistakes.
              </p>
            </>
          ) : (
            <p className="mt-2 text-sm text-muted">No summary has been made yet.</p>
          )}
          <GenerateSummaryForm studentId={studentId} course={filters.courseId} from={filters.from} to={filters.to} label={stored ? "Make a new summary" : "Create AI summary"} />
          <p className="mt-2 text-xs text-muted">Only the recorded figures on this page are sent to the AI service: no names, no email addresses.</p>
        </>
      )}
    </section>
  );
}
