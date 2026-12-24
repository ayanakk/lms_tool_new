import { courseOptions } from "@/modules/admin/courseOptions";
import NewUserPage from "@/modules/admin/NewUserPage";
import { requireRole } from "@/modules/shared/lib/session";

export default async function Page() {
  const admin = await requireRole("admin");
  return <NewUserPage courses={courseOptions(admin)} />;
}
