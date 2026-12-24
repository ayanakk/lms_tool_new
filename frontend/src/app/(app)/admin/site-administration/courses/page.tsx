import CoursesAdminPage from "@/modules/admin/CoursesAdminPage";
import { requireRole } from "@/modules/shared/lib/session";

export default async function Page() {
  const admin = await requireRole("admin");
  return <CoursesAdminPage admin={admin} />;
}
