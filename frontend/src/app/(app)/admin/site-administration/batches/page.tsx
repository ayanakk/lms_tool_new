import BatchesPage from "@/modules/admin/BatchesPage";
import { requireRole } from "@/modules/shared/lib/session";

export default async function Page() {
  await requireRole("admin");
  return <BatchesPage />;
}
