import { requireRole } from "@/modules/shared/lib/session";
import StudentDashboard from "@/modules/student/StudentDashboard";

export default async function Page() {
  const user = await requireRole("student");
  return <StudentDashboard user={user} />;
}
