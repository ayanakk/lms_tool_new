import AccountPasswordPage from "@/modules/shared/auth/AccountPasswordPage";
import { dashboardPath, requireUser } from "@/modules/shared/lib/session";

export default async function Page({ searchParams }: PageProps<"/account/password">) {
  const user = await requireUser();
  return <AccountPasswordPage homeHref={dashboardPath(user.role)} changed={(await searchParams).changed === "1"} />;
}
