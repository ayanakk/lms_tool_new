import NewCoursePage from "@/modules/admin/NewCoursePage";
import { requireRole } from "@/modules/shared/lib/session";

export default async function Page() {
  await requireRole("admin");
  return <NewCoursePage />;
}
