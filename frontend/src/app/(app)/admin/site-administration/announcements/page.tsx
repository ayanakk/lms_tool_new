import AnnouncementsPage from "@/modules/admin/AnnouncementsPage";
import { requireRole } from "@/modules/shared/lib/session";

export default async function Page() {
  const admin = await requireRole("admin");
  return <AnnouncementsPage admin={admin} />;
}
