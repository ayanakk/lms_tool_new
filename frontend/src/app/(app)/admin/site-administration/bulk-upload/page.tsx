import BulkUploadPage from "@/modules/admin/BulkUploadPage";
import { requireRole } from "@/modules/shared/lib/session";

export default async function Page() {
  const admin = await requireRole("admin");
  return <BulkUploadPage admin={admin} />;
}
