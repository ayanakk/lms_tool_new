import { Suspense } from "react";
import { redirect } from "next/navigation";
import { countUnread } from "@/data/announcements";
import { getCoursesForUser } from "@/data/courses";
import { getPhotoName } from "@/data/profiles";
import { getSettings } from "@/data/settings";
import StudentPhoto from "@/modules/shared/students/StudentPhoto";
import { dashboardPath, getCurrentUser } from "@/modules/shared/lib/session";
import AppShell from "./AppShell";
import Initials from "./Initials";
import type { NavGroup } from "./Sidebar";

const roleLabels = { admin: "Admin", teacher: "Teacher", student: "Student" };

// The layout every logged-in page sits in: sidebar + top bar. Not logged in -> login page.
async function Shell({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/");

  const settings = getSettings();
  const isStudent = user.role === "student";
  const isTeacher = user.role === "teacher";
  // The sidebar: groups of links. Students have one short list without headings.
  const dashboard = { href: dashboardPath(user.role), label: "Dashboard", icon: "dashboard" as const };
  const courses = { href: "/courses", label: user.role === "admin" ? "All Courses" : "My Courses", icon: "lessons" as const };
  const analysis = { href: "/analysis", label: isStudent ? "My Progress" : isTeacher ? "Student Performance" : "Student Analysis", icon: "progress" as const };
  let nav: NavGroup[] = [
    { heading: "Overview", items: [dashboard] },
    { heading: isTeacher ? "Teaching" : "Learning", items: [courses, analysis] },
  ];
  if (isStudent) nav = [{ items: [dashboard, courses, analysis, { href: `/students/${user.id}`, label: "My Profile", icon: "profile" }] }];
  if (user.role === "admin") nav.push({ heading: "Management", items: [{ href: "/admin/site-administration", label: "Site Administration", icon: "admin" }] });
  return (
    <AppShell
      user={{ name: user.name, email: user.email, roleLabel: roleLabels[user.role], profileHref: isStudent ? `/students/${user.id}` : undefined }}
      // Teachers have no photo upload, so they are shown by their initials.
      avatar={isTeacher ? <Initials name={user.name} size={32} /> : <StudentPhoto studentId={user.id} name={user.name} hasPhoto={!!getPhotoName(user.id)} size={32} />}
      nav={nav}
      // Only the courses this user may see, and only id and title are sent to the browser.
      courses={getCoursesForUser(user).map((c) => ({ id: c.id, title: c.title }))}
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
    <Suspense fallback={<p className="p-6 text-muted">Loading...</p>}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}
