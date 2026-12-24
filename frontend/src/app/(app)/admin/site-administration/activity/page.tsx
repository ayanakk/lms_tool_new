import ActivityPage from "@/modules/admin/ActivityPage";
import { requireRole } from "@/modules/shared/lib/session";

export default async function Page({ searchParams }: PageProps<"/admin/site-administration/activity">) {
  await requireRole("admin");
  return <ActivityPage params={await searchParams} />;
}
