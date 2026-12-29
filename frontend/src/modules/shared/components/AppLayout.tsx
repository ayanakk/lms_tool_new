import { Suspense } from "react";
import { redirect } from "next/navigation";
import { countUnread } from "@/data/announcements";
import { getSettings } from "@/data/settings";
import { dashboardPath, getCurrentUser } from "@/modules/shared/lib/session";
import AppShell from "./AppShell";
import { siteAdminPages } from "./siteAdminPages";

const roleLabels = { admin: "Admin", teacher: "Teacher", student: "Student" };

// The layout every logged-in page sits in: sidebar + top bar. Not logged in -> login page.
async function Shell({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/");

  const settings = getSettings();
  // The sidebar: groups of links, each with a heading.
  const nav = [{ heading: "Overview", items: [{ href: dashboardPath(user.role), label: "Dashboard" }] }];
  nav.push({
    heading: "Learning",
    items: [
      { href: "/courses", label: user.role === "admin" ? "All Courses" : "My Courses" },
      { href: "/analysis", label: user.role === "student" ? "My Progress" : "Student Analysis" },
    ],
  });
  if (user.role === "student") nav.push({ heading: "Account", items: [{ href: `/students/${user.id}`, label: "My Profile" }] });
  if (user.role === "admin") nav.push({ heading: "Site Administration", items: siteAdminPages.map(({ href, label }) => ({ href, label })) });
  return (
    <AppShell
      userName={user.name}
      roleLabel={roleLabels[user.role]}
      nav={nav}
      unread={countUnread(user)}
      instituteName={settings.instituteName}
      contactEmail={settings.contactEmail}
    >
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
