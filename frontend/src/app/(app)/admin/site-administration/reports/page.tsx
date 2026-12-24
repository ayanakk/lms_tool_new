import ReportsPage from "@/modules/admin/ReportsPage";
import { requireRole } from "@/modules/shared/lib/session";

export default async function Page({ searchParams }: PageProps<"/admin/site-administration/reports">) {
  const admin = await requireRole("admin");
  return <ReportsPage admin={admin} params={await searchParams} />;
}
