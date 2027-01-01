import Link from "next/link";
import type { ReactNode } from "react";
import { getStudentFacts } from "@/data/analysis";
import { listAnnouncementsFor } from "@/data/announcements";
import { getLatestFeedback } from "@/data/assignments";
import { getCourseContent, getCoursesForUser, type Course } from "@/data/courses";
import { listLiveClasses } from "@/data/liveClasses";
import { completedLessonIds } from "@/data/progress";
import type { User } from "@/data/users";
import { analyse } from "@/modules/shared/analysis/access";
import CourseBadge from "@/modules/shared/components/CourseBadge";
import Icon, { type IconName } from "@/modules/shared/components/icons";
import { formatDateIST, greetingFor, todayIST } from "@/modules/shared/lib/dates";
import JoinButton from "@/modules/shared/live/JoinButton";
import { classTimes, istDay, istTime } from "@/modules/shared/live/rules";
import DueCalendar from "./DueCalendar";

const card = "rounded-2xl bg-surface p-5 shadow-sm";
// The status is also written out, so the colour is never the only clue.
const statusTint = {
  "On Track": "bg-green-100 text-green-800",
  "Needs Attention": "bg-orange/25 text-orange-900",
  "At Risk": "bg-accent/15 text-danger",
  "Not Enough Data": "bg-subtle text-ink",
};
const shortDate = (utcIso: string) => new Date(utcIso).toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" });
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

// One course with how far the student is and which lesson comes next.
function courseProgress(userId: string, course: Course) {
  const done = completedLessonIds(userId, course.id);
  const lessons = getCourseContent(course.id).flatMap((s) => s.lessons.map((l) => ({ ...l, section: s.title })));
  const finished = lessons.filter((l) => done.has(l.id)).length;
  return {
    course,
    next: lessons.find((l) => !done.has(l.id)),
    total: lessons.length,
    left: lessons.length - finished,
    percent: lessons.length ? Math.round((finished * 100) / lessons.length) : 0,
  };
}

export default function StudentDashboard({ user }: { user: User }) {
  const now = new Date();
  const today = todayIST();
  const courses = getCoursesForUser(user).map((c) => courseProgress(user.id, c));
  // The same figures and status as the "My Progress" page.
  const analysis = analyse(user, user.id, { courseId: 0, batchId: 0, from: "", to: "" }, now)!;
  const { metrics: m, result, passMark } = analysis;
  const { assignments } = getStudentFacts(user.id, analysis.courseIds, {});
  const courseName = new Map(courses.map((c) => [c.course.id, c.course.title]));

  // Not submitted yet: upcoming ones first (soonest first), then overdue ones (newest first).
  const open = assignments.filter((a) => a.submittedAt === null);
  const upcoming = open.filter((a) => new Date(a.dueAt) > now);
  const overdue = open.filter((a) => new Date(a.dueAt) <= now).reverse();
  const toDo = [...upcoming, ...overdue];
  const daysLeft = (dueAt: string) => Math.round((Date.parse(istDay(Date.parse(dueAt))) - Date.parse(today)) / 86_400_000);
  const dueText = (dueAt: string) => {
    if (new Date(dueAt) <= now) return "Overdue";
    const n = daysLeft(dueAt);
    return n === 0 ? "Due today" : `${plural(n, "day")} left`;
  };

  // Live classes: the strip shows the next one that is today (or running now) and not over.
  const classes = listLiveClasses(analysis.courseIds);
  const todayClasses = classes.filter((c) => {
    const { start, endsAt } = classTimes(c);
    return endsAt > now.getTime() && (start <= now.getTime() || istDay(start) === today);
  });
  const liveNow = todayClasses[0];

  const resume = courses.find((c) => c.next);
  const scores = m.trend.slice(-6);
  const change = scores.length > 1 ? Math.round(scores[scores.length - 1].percent - scores[0].percent) : 0;
  const feedback = getLatestFeedback(user.id);
  const announcements = listAnnouncementsFor(user, 3);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="break-words text-2xl font-bold text-ink">{greetingFor(user.name, now)}</h1>
        <p className="text-sm text-muted">{now.toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long" })}</p>
      </div>

      {liveNow && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-orange bg-surface px-4 py-2">
          <p className="min-w-0 break-words text-sm text-ink">
            <span className="font-bold text-accent">Live class today</span> · <span className="font-semibold">{liveNow.title}</span> · {istTime(Date.parse(liveNow.startsAt))}
            {todayClasses.length > 1 && (
              <span className="text-muted"> · {todayClasses.length - 1} more today on your course pages</span>
            )}
          </p>
          <JoinButton classId={liveNow.id} opensAt={classTimes(liveNow).opensAt} endsAt={classTimes(liveNow).endsAt} serverNow={now.getTime()} />
        </div>
      )}

      {/* Continue learning */}
      <section className="relative overflow-hidden rounded-2xl bg-navy p-6 text-white">
        <span aria-hidden="true" className="absolute -top-16 right-10 h-44 w-44 rounded-full bg-accent sm:right-24" />
        <span aria-hidden="true" className="absolute -bottom-20 -right-12 h-40 w-40 rounded-full bg-orange" />
        <div className="relative">
          <p className="text-xs font-bold uppercase tracking-wider text-orange">Continue learning</p>
          <h2 className="mt-2 max-w-xl break-words text-2xl font-bold">
            {resume ? resume.next!.title : courses.some((c) => c.total > 0) ? "All lessons complete" : courses.length ? "No lessons yet" : "No courses yet"}
          </h2>
          <p className="mt-1 max-w-xl text-sm text-white/80">
            {resume
              ? `${resume.course.title} · ${resume.next!.section} · your next lesson`
              : courses.some((c) => c.total > 0)
                ? "Well done. You have marked every lesson as complete."
                : courses.length
                  ? "Your courses have no lessons yet."
                  : "You are not enrolled in a course yet. Please contact your admin."}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            {resume && (
              <Link href={`/courses/${resume.course.id}`} className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-navy hover:bg-white/90">
                Resume lesson
              </Link>
            )}
            <a href="#due-work" className="rounded-lg border border-white/50 px-4 py-2 text-sm font-semibold hover:bg-white/10">
              View due work
            </a>
          </div>
        </div>
      </section>

      {/* Four figures */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Figure icon="lessons" tint="bg-accent/10 text-accent" value={m.lessonsTotal ? `${m.lessonsDone}/${m.lessonsTotal}` : "No data"}
          label="Lessons done" note={m.completionPct === null ? "No lessons yet" : `${m.completionPct}% complete`} />
        <Figure icon="progress" tint="bg-ink/5 text-ink" value={m.averageScorePct === null ? "No data" : `${m.averageScorePct}%`}
          label="Average score" note={m.averageScorePct === null ? "Nothing graded yet" : `Pass mark ${passMark}%`} />
        <Figure icon="assignments" tint="bg-orange/15 text-orange" value={String(open.length)} label="Assignments due"
          note={overdue.length ? `${overdue.length} overdue` : upcoming.length ? `Next: ${dueText(upcoming[0].dueAt).toLowerCase()}` : "Nothing to submit"} />
        <Figure icon={result.status === "On Track" ? "check" : "progress"} tint={statusTint[result.status]} value={result.status} label="Your status"
          note={<Link href="/analysis" className="font-semibold text-accent hover:underline">See why</Link>} />
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0 space-y-4">
          {/* Courses */}
          {courses.length === 0 ? (
            <Panel title="My courses">
              <Empty>You have no courses yet. They appear here once your admin enrols you.</Empty>
            </Panel>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {courses.map((c, i) => (
                <Link key={c.course.id} href={`/courses/${c.course.id}`} className="overflow-hidden rounded-2xl bg-surface shadow-sm transition hover:shadow-md">
                  <div className={`break-words p-4 text-white ${i % 2 ? "bg-navy/90" : "bg-accent-dark"}`}>
                    <div className="flex items-center gap-3">
                      <CourseBadge title={c.course.title} />
                      <div className="min-w-0">
                        <h2 className="text-lg font-bold">{c.course.title}</h2>
                        <p className="text-sm text-white/80">{c.course.teacherName}</p>
                      </div>
                    </div>
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-muted">Next lesson</p>
                    <p className="break-words font-semibold text-ink">{c.next?.title ?? (c.total ? "All lessons complete" : "No lessons yet")}</p>
                    <div role="progressbar" aria-label={`${c.course.title} progress`} aria-valuenow={c.percent} aria-valuemin={0} aria-valuemax={100} className="mt-3 h-1.5 rounded-full bg-subtle">
                      <div className={`h-full rounded-full ${i % 2 ? "bg-primary" : "bg-accent-dark"}`} style={{ width: `${c.percent}%` }} />
                    </div>
                    <p className="mt-2 flex justify-between text-xs text-muted">
                      <span>{plural(c.left, "lesson")} left</span>
                      <span className="font-semibold text-ink">{c.percent}%</span>
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <Panel title="Score trend">
            {scores.length === 0 ? (
              <Empty>No graded work yet. Your scores will show here after your teacher grades them.</Empty>
            ) : (
              <>
                <ol className="mt-3 flex items-end justify-around gap-2">
                  {scores.map((s, i) => (
                    <li key={i} title={s.label} className="flex min-w-0 flex-1 flex-col items-center gap-1 text-xs">
                      <span className="font-semibold text-ink">{Math.round(s.percent)}%</span>
                      <span aria-hidden="true" className="flex h-28 w-full max-w-8 items-end">
                        <span className={`w-full rounded-t ${i === scores.length - 1 ? "bg-accent" : "bg-ink/20"}`} style={{ height: `${s.percent}%` }} />
                      </span>
                      <span className="min-h-8 text-center text-muted sm:min-h-0">{shortDate(s.at)}</span>
                      <span className="sr-only">{s.label}</span>
                    </li>
                  ))}
                </ol>
                <p className="mt-3 text-sm font-semibold text-ink">
                  {scores.length === 1
                    ? "Your first score. The trend appears after the next one."
                    : change === 0
                      ? `Same score as on ${shortDate(scores[0].at)}`
                      : `${change > 0 ? "Up" : "Down"} ${plural(Math.abs(change), "point")} since ${shortDate(scores[0].at)}`}
                </p>
              </>
            )}
          </Panel>

          <Panel title="Latest teacher feedback">
            {!feedback ? (
              <Empty>No feedback yet. It appears here when your teacher writes some.</Empty>
            ) : (
              <div className="mt-3 flex gap-3">
                <Icon name="message" className="h-5 w-5 shrink-0 text-accent" />
                <div className="min-w-0 break-words">
                  <Link href={`/courses/${feedback.courseId}/assignments/${feedback.assignmentId}`} className="font-semibold text-ink hover:text-accent hover:underline">
                    {feedback.title} · {feedback.marks}/{feedback.maxMarks}
                  </Link>
                  <p className="mt-1 line-clamp-3 text-sm text-ink">{feedback.feedback}</p>
                  <p className="mt-1 text-xs text-muted">{feedback.teacherName} · {feedback.courseTitle}</p>
                </div>
              </div>
            )}
          </Panel>
        </div>

        {/* Right column */}
        <div className="min-w-0 space-y-4">
          <div id="due-work" className={`${card} scroll-mt-4`}>
            <h2 className="mb-3 font-bold text-ink">Calendar</h2>
            <DueCalendar today={today} dueDates={assignments.map((a) => istDay(Date.parse(a.dueAt)))} classDates={classes.map((c) => istDay(Date.parse(c.startsAt)))} />
            {toDo.length === 0 ? (
              <Empty>Nothing to submit right now.</Empty>
            ) : (
              <ul className="mt-3 divide-y divide-line border-t border-line">
                {toDo.slice(0, 5).map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-2 py-2">
                    <div className="min-w-0 break-words">
                      <Link href={`/courses/${a.courseId}/assignments/${a.id}`} className="text-sm font-semibold text-ink hover:text-accent hover:underline">
                        {a.title}
                      </Link>
                      <p className="text-xs text-muted">{courseName.get(a.courseId)} · {shortDate(a.dueAt)}</p>
                    </div>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${new Date(a.dueAt) <= now ? "bg-accent/15 text-danger" : "bg-orange/20 text-ink"}`}>
                      {dueText(a.dueAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {toDo.length > 5 && <p className="text-xs text-muted">And {toDo.length - 5} more. Open a course to see them all.</p>}
          </div>

          <Panel title="Announcements">
            {announcements.length === 0 ? (
              <Empty>No announcements yet.</Empty>
            ) : (
              <>
                <ul className="mt-2 divide-y divide-line">
                  {announcements.map((a) => (
                    <li key={a.id} className="break-words py-2">
                      <p className="text-sm font-semibold text-ink">{a.title}</p>
                      <p className="line-clamp-2 text-sm text-ink">{a.body}</p>
                      <p className="text-xs text-muted">Posted by {a.authorName}, {formatDateIST(a.createdAt)}</p>
                    </li>
                  ))}
                </ul>
                <Link href="/notifications" className="text-sm font-semibold text-accent hover:underline">All announcements</Link>
              </>
            )}
          </Panel>
        </div>
      </div>
      <p className="text-xs text-muted">Demo data.</p>
    </div>
  );
}

function Figure({ icon, tint, value, label, note }: { icon: IconName; tint: string; value: string; label: string; note: ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-surface p-4 shadow-sm">
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tint}`}>
        <Icon name={icon} className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="text-xl font-bold leading-tight text-ink">{value}</p>
        <p className="text-sm text-ink">{label}</p>
        <p className="text-xs text-muted">{note}</p>
      </div>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={card}>
      <h2 className="font-bold text-ink">{title}</h2>
      {children}
    </section>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="mt-3 rounded-lg border border-dashed border-line px-3 py-2 text-sm text-muted">{children}</p>;
}
