import { Suspense } from "react";
import { redirect } from "next/navigation";
import { dashboardPath, getCurrentUser } from "@/modules/shared/lib/session";
import AppShell from "./AppShell";

const roleLabels = { admin: "Admin", teacher: "Teacher", student: "Student" };

// The layout every logged-in page sits in: sidebar + top bar. Not logged in -> login page.
async function Shell({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/");

  const nav = [
    { href: dashboardPath(user.role), label: "Dashboard" },
    { href: "/courses", label: user.role === "admin" ? "All Courses" : "My Courses" },
  ];
  if (user.role === "admin") nav.push({ href: "/admin/site-administration", label: "Site Administration" });
  return (
    <AppShell userName={user.name} roleLabel={roleLabels[user.role]} nav={nav}>
      {children}
    </AppShell>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="p-6 text-gray-500">Loading...</p>}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}
