import UsersPage from "@/modules/admin/UsersPage";
import { requireRole } from "@/modules/shared/lib/session";

export default async function Page({ searchParams }: PageProps<"/admin/site-administration/users">) {
  await requireRole("admin");
  return <UsersPage params={await searchParams} />;
}
