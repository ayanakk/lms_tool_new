import Link from "next/link";
import type { ReactNode } from "react";
import { getTeacherSubmissions, listAssignments, type TeacherSubmission } from "@/data/assignments";
import { getCoursesForUser, listCourseStudents } from "@/data/courses";
import type { User } from "@/data/users";
import CourseBadge from "@/modules/shared/components/CourseBadge";
import Icon, { type IconName } from "@/modules/shared/components/icons";
import Card from "@/modules/shared/components/ui/Card";
import EmptyState from "@/modules/shared/components/ui/EmptyState";
import PageHeader from "@/modules/shared/components/ui/PageHeader";
import StatCard from "@/modules/shared/components/ui/StatCard";
import { formatIST, greetingFor } from "@/modules/shared/lib/dates";

const WEEK = 7 * 24 * 60 * 60 * 1000;
const blue = "bg-blue-100 text-blue-700";
const green = "bg-green-100 text-green-700";
const amber = "bg-orange/15 text-amber-700";
const red = "bg-accent/10 text-danger";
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
    actions.push({ label: "Create Assignment", href: courses.length === 1 ? `${coursePage}#assignments` : coursePage, icon: "assignments", tint: green });
  }
  if (waiting.length > 0) actions.push({ label: "View Submissions", href: submissionItem(waiting[0]).href, icon: "layers", tint: amber });
  actions.push({ label: "Student Performance", href: "/analysis", icon: "progress", tint: purple });

  return (
    <div className="space-y-4">
      <PageHeader
        title={greetingFor(user.name, now)}
        note={`${now.toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long" })} · Demo data`}
      />

      {/* Four figures */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon="lessons" tint={blue} value={courses.length} label="Assigned courses" />
        <StatCard icon="students" tint={green} value={students.size} label="Total students" />
        <StatCard icon="assignments" tint={amber} value={waiting.length} label="Pending reviews" />
        <StatCard icon="layers" tint={purple} value={assignments.length} label="Assignments created" />
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-4">
          <Card title="Needs your attention">
            <div className="divide-y divide-line">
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
          </Card>

        {/* Courses */}
        <Card
          title="My assigned courses"
          action={
            courses.length > 0 && (
              <Link href="/courses" className="shrink-0 text-sm font-semibold text-accent hover:underline">
                View all →
              </Link>
            )
          }
        >
          {courses.length === 0 ? (
            <EmptyState>No courses are assigned to you yet. Please contact your admin.</EmptyState>
          ) : (
            <ul className="divide-y divide-line">
              {courses.map((c) => (
                <li key={c.id}>
                  <Link href={`/courses/${c.id}`} className="flex items-center gap-3 py-2 hover:bg-subtle">
                    <CourseBadge title={c.title} size={44} />
                    <span className="min-w-0 flex-1 break-words">
                      <span className="block text-sm font-semibold text-ink">{c.title}</span>
                      <span className="block text-xs text-muted">
                        {plural(c.studentCount, "Student")} · {plural(c.lessonCount, "Lesson")}
                      </span>
                    </span>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${c.status === "active" ? green : "bg-subtle text-ink"}`}>
                      {c.status === "active" ? "● Active" : "Hidden"}
                    </span>
                    <Chevron />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
        </div>

        <Card title="Quick actions">
          <div className="grid grid-cols-2 gap-2">
            {actions.map((a) => (
              <Link key={a.label} href={a.href} className={`flex flex-col items-center gap-1 rounded-lg p-3 text-center hover:brightness-95 ${a.tint}`}>
                <Icon name={a.icon} className="h-5 w-5" />
                <span className="text-xs font-semibold text-ink">{a.label}</span>
              </Link>
            ))}
          </div>
        </Card>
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
        <span className="block text-sm font-semibold text-ink">{title}</span>
        <span className="block text-xs text-muted">{note}</span>
      </span>
      {badgeArea}
    </>
  );
  if (items.length === 0) {
    return <div className="flex items-center gap-3 py-2">{row(<span className="shrink-0 text-right text-xs text-muted">{empty}</span>)}</div>;
  }
  return (
    <details className="group">
      <summary className="flex cursor-pointer list-none items-center gap-3 py-2 hover:bg-subtle [&::-webkit-details-marker]:hidden">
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
            <Link href={item.href} className="text-sm font-semibold text-ink hover:text-accent hover:underline">
              {item.title}
            </Link>
            <p className="text-xs text-muted">{item.note}</p>
          </li>
        ))}
        {items.length > 5 && <li className="text-xs text-muted">And {items.length - 5} more. Open a course to see them all.</li>}
      </ul>
    </details>
  );
}

// The "›" at the end of a row (the down arrow turned sideways).
function Chevron({ className = "" }: { className?: string }) {
  return <Icon name="chevron" className={`h-4 w-4 shrink-0 -rotate-90 text-muted ${className}`} />;
}
