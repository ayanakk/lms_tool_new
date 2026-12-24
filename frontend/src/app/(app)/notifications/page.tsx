import NotificationsPage from "@/modules/shared/announcements/NotificationsPage";
import { requireUser } from "@/modules/shared/lib/session";

export default async function Page() {
  const user = await requireUser();
  return <NotificationsPage user={user} />;
}
