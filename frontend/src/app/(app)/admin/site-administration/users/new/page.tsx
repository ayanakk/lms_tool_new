import NewUserPage from "@/modules/admin/NewUserPage";
import { requireRole } from "@/modules/shared/lib/session";

export default async function Page() {
  await requireRole("admin");
  return <NewUserPage />;
}
