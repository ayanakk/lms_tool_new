// Sample CSV for the bulk upload. Admin only.
import { SAMPLE_CSV } from "@/modules/admin/bulkUpload";
import { csvResponse } from "@/modules/admin/csv";
import { getCurrentUser } from "@/modules/shared/lib/session";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin" || user.forcePasswordChange) return new Response("Not allowed", { status: 403 });
  return csvResponse("students-sample.csv", SAMPLE_CSV);
}
