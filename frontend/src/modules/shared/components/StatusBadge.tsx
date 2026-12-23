import type { Status } from "@/data/assignments";

// Coloured label. The status is always written out too, so colour is never the only clue.
const styles: Record<Status, string> = {
  "Not Submitted": "bg-gray-200 text-gray-800",
  Submitted: "bg-blue-100 text-blue-800",
  "Late Submission": "bg-orange/20 text-orange-900",
  Graded: "bg-green-100 text-green-800",
};

export default function StatusBadge({ status }: { status: Status }) {
  return <span className={`inline-block rounded-full px-3 py-0.5 text-xs font-semibold ${styles[status]}`}>{status}</span>;
}
