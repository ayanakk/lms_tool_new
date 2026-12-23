import AdminDashboard from "@/modules/admin/AdminDashboard";
import { requireRole } from "@/modules/shared/lib/session";

export default async function Page() {
  const user = await requireRole("admin");
  return <AdminDashboard user={user} />;
}
