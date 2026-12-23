import { requireRole } from "@/modules/shared/lib/session";
import TeacherDashboard from "@/modules/teacher/TeacherDashboard";

export default async function Page() {
  const user = await requireRole("teacher");
  return <TeacherDashboard user={user} />;
}
