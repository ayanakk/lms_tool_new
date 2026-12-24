import SettingsPage from "@/modules/admin/SettingsPage";
import { requireRole } from "@/modules/shared/lib/session";

export default async function Page() {
  await requireRole("admin");
  return <SettingsPage />;
}
