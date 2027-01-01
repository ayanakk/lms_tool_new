import type { Status } from "@/data/assignments";
import Badge, { type Tone } from "./ui/Badge";

// Coloured label. The status is always written out too, so colour is never the only clue.
const tones: Record<Status, Tone> = {
  "Not Submitted": "grey",
  Submitted: "blue",
  "Late Submission": "orange",
  Graded: "green",
};

export default function StatusBadge({ status }: { status: Status }) {
  return <Badge tone={tones[status]}>{status}</Badge>;
}
