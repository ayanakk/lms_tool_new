import { notFound } from "next/navigation";
import { getUserListItem } from "@/data/users";
import EditUserPage from "@/modules/admin/EditUserPage";
import { requireRole } from "@/modules/shared/lib/session";

export default async function Page({ params }: PageProps<"/admin/site-administration/users/[id]">) {
  const admin = await requireRole("admin");
  const { id } = await params;
  const target = getUserListItem(id); // never includes the password hash
  if (!target) notFound();
  return <EditUserPage target={target} adminId={admin.id} />;
}
