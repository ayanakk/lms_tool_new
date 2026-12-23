import { redirect } from "next/navigation";
import { requireRole } from "@/modules/shared/lib/session";

export default async function Page() {
  await requireRole("admin");
  redirect("/admin/site-administration/users"); // "Users" is the first tab
}
