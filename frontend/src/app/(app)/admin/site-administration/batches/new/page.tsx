import NewBatchPage from "@/modules/admin/NewBatchPage";
import { requireRole } from "@/modules/shared/lib/session";

export default async function Page() {
  await requireRole("admin");
  return <NewBatchPage />;
}
