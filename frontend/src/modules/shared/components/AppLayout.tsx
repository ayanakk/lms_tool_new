import { Suspense } from "react";
import { redirect } from "next/navigation";
import { countUnread } from "@/data/announcements";
import { getPhotoName } from "@/data/profiles";
import { getSettings } from "@/data/settings";
import StudentPhoto from "@/modules/shared/students/StudentPhoto";
import { dashboardPath, getCurrentUser } from "@/modules/shared/lib/session";
import AppShell, { type NavGroup } from "./AppShell";

const roleLabels = { admin: "Admin", teacher: "Teacher", student: "Student" };

// "Good morning, Asha" and today's date, both in India time. Shown in the top bar of the student dashboard.
function greetingFor(name: string) {
  const now = new Date();
  const hour = Number(now.toLocaleString("en-GB", { timeZone: "Asia/Kolkata", hour: "numeric", hourCycle: "h23" }));
  const part = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";
  const date = now.toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long" });
  return { title: `Good ${part}, ${name.replace(/^\[DEMO\]\s*/, "").split(" ")[0]}`, date };
}

// The layout every logged-in page sits in: sidebar + top bar. Not logged in -> login page.
async function Shell({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/");

  const settings = getSettings();
  const isStudent = user.role === "student";
  // The sidebar: groups of links. Students have one short list without headings.
  const dashboard = { href: dashboardPath(user.role), label: "Dashboard", icon: "dashboard" as const };
  const courses = { href: "/courses", label: user.role === "admin" ? "All Courses" : "My Courses", icon: "lessons" as const };
  const analysis = { href: "/analysis", label: isStudent ? "My Progress" : "Student Analysis", icon: "progress" as const };
  let nav: NavGroup[] = [
    { heading: "Overview", items: [dashboard] },
    { heading: "Learning", items: [courses, analysis] },
  ];
  if (isStudent) nav = [{ items: [dashboard, courses, analysis, { href: `/students/${user.id}`, label: "My Profile", icon: "profile" }] }];
  if (user.role === "admin") nav.push({ heading: "Management", items: [{ href: "/admin/site-administration", label: "Site Administration", icon: "admin" }] });
  return (
    <AppShell
      userName={user.name}
      roleLabel={isStudent ? "" : roleLabels[user.role]}
      avatar={<StudentPhoto studentId={user.id} name={user.name} hasPhoto={!!getPhotoName(user.id)} size={36} />}
      greeting={isStudent ? greetingFor(user.name) : undefined}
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
