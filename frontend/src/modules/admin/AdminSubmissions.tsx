import type { Assignment } from "@/data/assignments";
import StudentWorkList from "@/modules/shared/assignments/StudentWorkList";

// The admin's view of an assignment: read-only. Admin can see work and marks, but cannot grade.
export default function AdminSubmissions({ assignment }: { assignment: Assignment }) {
  return <StudentWorkList assignment={assignment} showMarks note="Admin can view submissions but not grade them." />;
}
