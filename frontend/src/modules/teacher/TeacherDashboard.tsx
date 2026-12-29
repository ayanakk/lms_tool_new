import Link from "next/link";
import type { ReactNode } from "react";
import { getTeacherSubmissions, listAssignments, type TeacherSubmission } from "@/data/assignments";
import { getCoursesForUser, listCourseStudents } from "@/data/courses";
import type { User } from "@/data/users";
import Icon, { type IconName } from "@/modules/shared/components/icons";
import Initials from "@/modules/shared/components/Initials";
import { formatIST, greetingFor } from "@/modules/shared/lib/dates";
import BannerArt from "./BannerArt";

const card = "rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm";
const heading = "text-[17px] font-bold text-navy";
const WEEK = 7 * 24 * 60 * 60 * 1000;
const blue = "bg-blue-100 text-blue-700";
const green = "bg-green-100 text-green-700";
const amber = "bg-orange/15 text-amber-700";
const red = "bg-accent/10 text-accent-dark";
const purple = "bg-purple-100 text-purple-700";
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

type Item = { key: string; href: string; title: string; note: string };

export default function TeacherDashboard({ user }: { user: User }) {
  const now = new Date();
  // Everything below comes from the courses this teacher teaches.
  const courses = getCoursesForUser(user);
  const assignments = courses.flatMap((c) => listAssignments(c.id).map((a) => ({ ...a, courseTitle: c.title })));
  const students = new Set(courses.flatMap((c) => listCourseStudents(c.id).map((s) => s.id)));
  const submissions = getTeacherSubmissions(user.id);

  const waiting = submissions.filter((s) => !s.isGraded).reverse(); // oldest first
  const recent = submissions.filter((s) => Date.parse(s.submittedAt) >= now.getTime() - WEEK);
  const upcoming = assignments
    .filter((a) => Date.parse(a.dueAt) > now.getTime() && Date.parse(a.dueAt) <= now.getTime() + WEEK)
    .sort((a, b) => a.dueAt.localeCompare(b.dueAt));

  const submissionItem = (s: TeacherSubmission): Item => ({
    key: `${s.assignmentId}-${s.studentName}-${s.submittedAt}`,
    href: `/courses/${s.courseId}/assignments/${s.assignmentId}`,
    title: `${s.studentName}: ${s.title}`,
    note: `${s.courseTitle} · ${formatIST(s.submittedAt)}${s.isLate ? " (late)" : ""}`,
  });

  // Upload and create forms are on the course page: with one course go straight there, else pick a course first.
  const coursePage = courses.length === 1 ? `/courses/${courses[0].id}` : "/courses";
  const actions: { label: string; href: string; icon: IconName; tint: string }[] = [];
  if (courses.length > 0) {
    actions.push({ label: "Upload Material", href: coursePage, icon: "upload", tint: blue });
    actions.push({ label: "Create Assignment", href: coursePage, icon: "assignments", tint: green });
  }
  if (waiting.length > 0) actions.push({ label: "View Submissions", href: submissionItem(waiting[0]).href, icon: "layers", tint: amber });
  actions.push({ label: "Student Performance", href: "/analysis", icon: "progress", tint: purple });

  return (
    <div className="space-y-3">
      {/* Banner */}
      <section className="flex min-h-[120px] items-center gap-4 overflow-hidden rounded-xl border border-gray-200 bg-linear-to-r from-white via-white to-blue-100 px-5 py-3 shadow-sm">
        <span className="hidden sm:block">
          <Initials name={user.name} size={72} />
        </span>
        <div className="min-w-0 flex-1 break-words sm:border-l sm:border-gray-200 sm:pl-4">
          <h1 className="text-[26px] font-bold leading-tight text-navy">{greetingFor(user.name, now)}!</h1>
          <p className="mt-0.5 text-sm text-gray-600">Welcome back to your teaching workspace.</p>
          <p className="text-xs text-navy">
            {now.toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", weekday: "short", day: "numeric", month: "short", year: "numeric" })} · Demo data
          </p>
        </div>
        <BannerArt className="hidden w-40 shrink-0 lg:block" />
      </section>

      {/* Four figures */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Figure icon="lessons" tint={blue} line="border-t-blue-700" value={courses.length} label="Assigned Courses" />
        <Figure icon="students" tint={green} line="border-t-green-700" value={students.size} label="Total Students" />
        <Figure icon="assignments" tint={amber} line="border-t-amber-700" value={waiting.length} label="Pending Reviews" />
        <Figure icon="layers" tint={purple} line="border-t-purple-700" value={assignments.length} label="Assignments Created" />
      </div>

      <div className="grid items-start gap-3 lg:grid-cols-2">
        {/* Courses */}
        <section className={`${card} min-w-0`}>
          <div className="flex items-center justify-between gap-2 border-b border-gray-100 pb-2">
            <h2 className={heading}>My Assigned Courses</h2>
            {courses.length > 0 && (
              <Link href="/courses" className="shrink-0 text-sm font-semibold text-blue-700 hover:underline">
                View All →
              </Link>
            )}
          </div>
          {courses.length === 0 ? (
            <Empty>No courses are assigned to you yet. Please contact your admin.</Empty>
          ) : (
            <ul className="divide-y divide-gray-100">
              {courses.map((c, i) => (
                <li key={c.id}>
                  <Link href={`/courses/${c.id}`} className="flex items-center gap-3 py-2 hover:bg-gray-50">
                    <span aria-hidden="true" className={`flex h-11 w-11 shrink-0 flex-col items-center justify-center overflow-hidden rounded-lg text-center text-xs font-bold leading-tight ${i % 2 ? amber : blue}`}>
                      {c.title.split(/\s+/).slice(0, 2).map((word, j) => (
                        <span key={j} className="max-w-full truncate px-1">{word}</span>
                      ))}
                    </span>
                    <span className="min-w-0 flex-1 break-words">
                      <span className="block text-sm font-semibold text-navy">{c.title}</span>
                      <span className="block text-xs text-gray-500">
                        {plural(c.studentCount, "Student")} · {plural(c.lessonCount, "Lesson")}
                      </span>
                    </span>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${c.status === "active" ? green : "bg-gray-200 text-gray-800"}`}>
                      {c.status === "active" ? "● Active" : "Hidden"}
                    </span>
                    <Chevron />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="min-w-0 space-y-3">
          <section className={card}>
            <h2 className={`${heading} border-b border-gray-100 pb-2`}>Needs your attention</h2>
            <div className="divide-y divide-gray-100">
              <Attention icon="assignments" tint={red} title="Assignment submissions" note="Awaiting evaluation" badge="Pending" items={waiting.map(submissionItem)} empty="Nothing to grade." />
              <Attention icon="students" tint={green} title="Recent student submissions" note="Received in the last 7 days" badge="New" items={recent.map(submissionItem)} empty="No new submissions." />
              <Attention
                icon="progress"
                tint={amber}
                title="Upcoming deadlines"
                note="Assignments due in the next 7 days"
                badge="Upcoming"
                items={upcoming.map((a) => ({ key: String(a.id), href: `/courses/${a.courseId}/assignments/${a.id}`, title: a.title, note: `${a.courseTitle} · Due ${formatIST(a.dueAt)}` }))}
                empty="No deadlines this week."
              />
            </div>
          </section>

          <section className={card}>
            <h2 className={heading}>Quick Actions</h2>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {actions.map((a) => (
                <Link key={a.label} href={a.href} className={`flex flex-col items-center gap-1 rounded-lg p-2 text-center hover:brightness-95 ${a.tint}`}>
                  <Icon name={a.icon} className="h-5 w-5" />
                  <span className="text-xs font-semibold text-navy">{a.label}</span>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function Figure({ icon, tint, line, value, label }: { icon: IconName; tint: string; line: string; value: number; label: string }) {
  return (
    <div className={`flex min-h-[90px] items-center gap-3 rounded-xl border-t-4 bg-white px-4 py-2 shadow-sm ${line}`}>
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tint}`}>
        <Icon name={icon} className="h-6 w-6" />
      </span>
      <div className="min-w-0">
        <p className="text-[24px] font-bold leading-tight text-navy">{value}</p>
        <p className="text-sm text-gray-600">{label}</p>
      </div>
    </div>
  );
}

// One row of "Needs your attention". It opens to show the items, each linking to its assignment page.
function Attention({ icon, tint, title, note, badge, items, empty }: { icon: IconName; tint: string; title: string; note: string; badge: string; items: Item[]; empty: string }) {
  const row = (badgeArea: ReactNode) => (
    <>
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${tint}`}>
        <Icon name={icon} className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1 break-words">
        <span className="block text-sm font-semibold text-navy">{title}</span>
        <span className="block text-xs text-gray-500">{note}</span>
      </span>
      {badgeArea}
    </>
  );
  if (items.length === 0) {
    return <div className="flex items-center gap-3 py-2">{row(<span className="shrink-0 text-right text-xs text-gray-500">{empty}</span>)}</div>;
  }
  return (
    <details className="group">
      <summary className="flex cursor-pointer list-none items-center gap-3 py-2 hover:bg-gray-50 [&::-webkit-details-marker]:hidden">
        {row(
          <>
            <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${tint}`}>
              {items.length} {badge}
            </span>
            <Chevron className="group-open:rotate-0" />
          </>,
        )}
      </summary>
      <ul className="mb-2 space-y-1.5 sm:pl-12">
        {items.slice(0, 5).map((item) => (
          <li key={item.key} className="break-words">
            <Link href={item.href} className="text-sm font-semibold text-navy hover:text-accent hover:underline">
              {item.title}
            </Link>
            <p className="text-xs text-gray-500">{item.note}</p>
          </li>
        ))}
        {items.length > 5 && <li className="text-xs text-gray-500">And {items.length - 5} more. Open a course to see them all.</li>}
      </ul>
    </details>
  );
}

// The "›" at the end of a row (the down arrow turned sideways).
function Chevron({ className = "" }: { className?: string }) {
  return <Icon name="chevron" className={`h-4 w-4 shrink-0 -rotate-90 text-gray-400 ${className}`} />;
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="mt-3 rounded-lg border border-dashed border-gray-200 px-3 py-2 text-sm text-gray-500">{children}</p>;
}
