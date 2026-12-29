import { Suspense } from "react";
import { redirect } from "next/navigation";
import { countUnread } from "@/data/announcements";
import { getPhotoName } from "@/data/profiles";
import { getSettings } from "@/data/settings";
import StudentPhoto from "@/modules/shared/students/StudentPhoto";
import { greetingFor } from "@/modules/shared/lib/dates";
import { dashboardPath, getCurrentUser } from "@/modules/shared/lib/session";
import AppShell, { type NavGroup } from "./AppShell";
import Initials from "./Initials";

const roleLabels = { admin: "Admin", teacher: "Teacher", student: "Student" };

// The greeting and today's date (India time), shown in the top bar of the student dashboard.
function studentGreeting(name: string) {
  const date = new Date().toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long" });
  return { title: greetingFor(name), date };
}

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
      userName={user.name}
      roleLabel={user.role === "admin" ? roleLabels.admin : ""}
      // Teachers have no photo upload, so they are shown by their initials.
      avatar={isTeacher ? <Initials name={user.name} /> : <StudentPhoto studentId={user.id} name={user.name} hasPhoto={!!getPhotoName(user.id)} size={36} />}
      profileCard={
        isTeacher ? (
          <div className="mt-3 flex items-center gap-2.5 rounded-xl bg-white/10 p-2.5">
            <Initials name={user.name} size={38} />
            <div className="min-w-0">
              <p className="break-words text-sm font-semibold">{user.name}</p>
              <span className="rounded-full bg-blue-800 px-2.5 py-0.5 text-xs font-semibold">{roleLabels.teacher}</span>
            </div>
          </div>
        ) : undefined
      }
      greeting={isStudent ? studentGreeting(user.name) : undefined}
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
