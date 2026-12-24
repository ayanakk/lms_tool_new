// CSV export of a report. Admin only. Uses the same filters as the Reports page.
import { logActivity } from "@/data/activity";
import { csvResponse, toCsv } from "@/modules/admin/csv";
import { readReport, runReport } from "@/modules/admin/reportQuery";
import { getCurrentUser } from "@/modules/shared/lib/session";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin" || user.forcePasswordChange) return new Response("Not allowed", { status: 403 });

  const query = readReport(Object.fromEntries(new URL(request.url).searchParams));
  const report = runReport(query, 20000);
  logActivity(user, "Report exported", `${query.type} report, ${report.total} rows`);
  return csvResponse(`report-${query.type}.csv`, toCsv(report.columns, report.rows));
}
