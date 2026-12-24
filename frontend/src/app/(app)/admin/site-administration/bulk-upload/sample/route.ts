// Sample CSV for the bulk upload. Admin only.
import { listCourseTitles } from "@/data/courses";
import { sampleCsv } from "@/modules/admin/bulkUpload";
import { csvResponse } from "@/modules/admin/csv";
import { getCurrentUser } from "@/modules/shared/lib/session";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin" || user.forcePasswordChange) return new Response("Not allowed", { status: 403 });
  return csvResponse("students-sample.csv", sampleCsv(listCourseTitles().map((c) => c.title)));
}
