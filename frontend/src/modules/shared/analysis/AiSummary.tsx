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
    <section className="mt-4 rounded-2xl bg-white p-5 shadow">
      <h2 className="text-lg font-bold text-navy">AI summary and revision suggestions</h2>
      {!configured ? (
        <p className="mt-2 text-sm text-gray-600">
          The AI summary is not set up on this server, so no summary is shown. An administrator can turn it on by adding <code>AI_API_KEY</code> and{" "}
          <code>AI_MODEL</code> (and optionally <code>AI_API_BASE_URL</code>) to <code>frontend/.env.local</code>.
        </p>
      ) : notEnough ? (
        <p className="mt-2 text-sm text-gray-600">There is not enough recorded work yet for a summary.</p>
      ) : (
        <>
          {stored ? (
            <>
              <p className="mt-2 whitespace-pre-wrap text-sm text-navy">{stored.summary}</p>
              <p className="mt-2 text-xs text-gray-500">
                Written by an AI model ({stored.model}) on {formatIST(stored.createdAt)} from the figures on this page as they were then. It can make mistakes.
              </p>
            </>
          ) : (
            <p className="mt-2 text-sm text-gray-600">No summary has been made yet.</p>
          )}
          <GenerateSummaryForm studentId={studentId} course={filters.courseId} from={filters.from} to={filters.to} label={stored ? "Make a new summary" : "Create AI summary"} />
          <p className="mt-2 text-xs text-gray-400">Only the recorded figures on this page are sent to the AI service: no names, no email addresses.</p>
        </>
      )}
    </section>
  );
}
