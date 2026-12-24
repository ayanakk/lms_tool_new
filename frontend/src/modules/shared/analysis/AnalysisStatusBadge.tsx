import type { AnalysisStatus } from "./status";

// The status is always written out, so colour is never the only clue.
const styles: Record<AnalysisStatus, string> = {
  "On Track": "bg-green-100 text-green-800",
  "Needs Attention": "bg-orange/25 text-orange-900",
  "At Risk": "bg-accent/15 text-accent-dark",
  "Not Enough Data": "bg-gray-200 text-gray-800",
};

export default function AnalysisStatusBadge({ status }: { status: AnalysisStatus }) {
  return <span className={`inline-block rounded-full px-3 py-0.5 text-xs font-semibold ${styles[status]}`}>{status}</span>;
}
