import Link from "next/link";
import type { ReactNode } from "react";
import { getSubmission, listAssignments, statusOf } from "@/data/assignments";
import { getCourseContent, type Course } from "@/data/courses";
import { listLiveClasses, type LiveClass } from "@/data/liveClasses";
import { listMaterials } from "@/data/materials";
import { listVideos, type Video } from "@/data/videos";
import type { User } from "@/data/users";
import Breadcrumbs from "@/modules/shared/components/Breadcrumbs";
import CourseBadge from "@/modules/shared/components/CourseBadge";
import { AddLessonForm, AddSectionForm, LessonEditor, SectionEditor } from "./ContentForms";
import Icon, { type IconName } from "@/modules/shared/components/icons";
import StatusBadge from "@/modules/shared/components/StatusBadge";
import Card from "@/modules/shared/components/ui/Card";
import EmptyState from "@/modules/shared/components/ui/EmptyState";
import Tabs from "@/modules/shared/components/ui/Tabs";
import { classTimes, istDay } from "@/modules/shared/live/rules";
import { formatIST } from "@/modules/shared/lib/dates";
import LiveClassBox from "@/modules/shared/live/LiveClassBox";
import { dashboardPath } from "@/modules/shared/lib/session";

// The course page, the same for every role. Role-only parts are passed in from outside:
//   classTools, classEditor: the teacher's "add live class" form and the edit / remove buttons of each class
//   assignmentTools: shown under the assignment list (the teacher's "create assignment" form)
//   sectionTools:    shown under the notes of each section (the teacher's "upload notes" form)
//   lessonTools:     shown next to each lesson (the student's "mark complete" button)
//   videoView:       how one video is shown (student: the player, teacher/admin: the progress table)
//   videoTools:      shown under the videos of each section (the teacher's "add video" form)
//   canEditContent:  true for the course's teacher and for admins: shows add / edit / remove for sections and lessons
export default function CourseView({
  user,
  course,
  classTools,
  classEditor,
  assignmentTools,
  sectionTools,
  lessonTools,
  videoView,
  videoTools,
  canEditContent = false,
}: {
  user: User;
  course: Course;
  classTools?: ReactNode;
  classEditor?: (liveClass: LiveClass) => ReactNode;
  assignmentTools?: ReactNode;
  sectionTools?: (sectionId: number) => ReactNode;
  lessonTools?: (lessonId: number) => ReactNode;
  videoView: (video: Video) => ReactNode;
  videoTools?: (sectionId: number) => ReactNode;
  canEditContent?: boolean;
}) {
  const sections = getCourseContent(course.id);
  const materials = listMaterials(course.id);
  const assignments = listAssignments(course.id);
  const videos = listVideos(course.id);
  // For the "Live classes" tab: how many are still to come, and whether one is today.
  const now = new Date().getTime();
  const coming = listLiveClasses([course.id]).filter((c) => classTimes(c).endsAt > now);
  const classToday = coming.some((c) => istDay(classTimes(c).start) === istDay(now));

  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Dashboard", href: dashboardPath(user.role) },
          { label: user.role === "admin" ? "All Courses" : "My Courses", href: "/courses" },
          { label: course.title },
        ]}
      />

      {/* Course header */}
      <header className="mb-5 flex flex-wrap items-start gap-4 rounded-xl border border-line border-t-4 border-t-accent bg-surface p-5 shadow-sm">
        <CourseBadge title={course.title} size={64} />
        <div className="min-w-0 flex-1 break-words">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-ink">{course.title}</h1>
            <span className="rounded-full bg-orange/15 px-3 py-0.5 text-xs font-semibold text-ink">{course.category}</span>
          </div>
          <p className="mt-1 text-sm text-muted">{course.description}</p>
          <p className="mt-2 text-sm text-muted">
            Teacher: <span className="font-medium text-ink">{course.teacherName}</span> · {count(sections.length, "section")} ·{" "}
            {count(course.lessonCount, "lesson")}
          </p>
        </div>
      </header>

      <Tabs
        label="Course"
        tabs={[
          {
            key: "content",
            label: "Course content",
            content: (
              <>
          {/* Course content: one collapsible card per section (the first one is open) */}
          {sections.length === 0 && <EmptyState>This course has no sections yet.{canEditContent && " Use \"Add section\" below to start."}</EmptyState>}
          <div className="space-y-4">
            {sections.map((s, i) => {
              const sectionNotes = materials.filter((m) => m.sectionId === s.id);
              const sectionVideos = videos.filter((v) => v.sectionId === s.id);
              return (
                <details key={s.id} open={i === 0} className="group overflow-hidden rounded-xl border border-line bg-surface shadow-sm">
                  <summary className="flex cursor-pointer list-none items-center gap-4 p-5 transition hover:bg-subtle [&::-webkit-details-marker]:hidden">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-bold text-on-primary">{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-ink">{withoutNumber(s.title)}</h3>
                      <p className="mt-0.5 text-xs text-muted">
                        {count(s.lessons.length, "lesson")} · {count(sectionNotes.length, "note")} · {count(sectionVideos.length, "video")}
                      </p>
                    </div>
                    <Icon name="chevron" className="h-5 w-5 shrink-0 text-muted transition group-open:rotate-180" />
                  </summary>

                  <div className="space-y-6 border-t border-line p-5">
                    {/* Lessons */}
                    <div>
                      <GroupHeading icon="lessons" title="Lessons" total={s.lessons.length} tint="bg-ink/5 text-ink" />
                      {s.lessons.length === 0 ? (
                        <EmptyState>No lessons in this section yet.</EmptyState>
                      ) : (
                        <ol className="mt-2 divide-y divide-line">
                          {s.lessons.map((l, j) => (
                            <li key={l.id} className="flex flex-wrap items-start gap-x-3 py-2.5">
                              <span className="mt-0.5 w-10 shrink-0 rounded-md bg-subtle py-0.5 text-center text-xs font-semibold text-muted">
                                {i + 1}.{j + 1}
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="font-medium text-ink">{l.title}</p>
                                {l.description && <p className="line-clamp-2 text-sm text-muted">{l.description}</p>}
                              </div>
                              {lessonTools && <div className="shrink-0">{lessonTools(l.id)}</div>}
                              {canEditContent && (
                                <div className="basis-full pl-[52px]">
                                  <LessonEditor lessonId={l.id} title={l.title} description={l.description} />
                                </div>
                              )}
                            </li>
                          ))}
                        </ol>
                      )}
                      {canEditContent && <AddLessonForm sectionId={s.id} />}
                    </div>

                    {/* Notes */}
                    <div>
                      <GroupHeading icon="notes" title="Notes (PDF)" total={sectionNotes.length} tint="bg-orange/15 text-orange" />
                      {sectionNotes.length === 0 ? (
                        <EmptyState>No notes uploaded yet.</EmptyState>
                      ) : (
                        <ul className="mt-2 divide-y divide-line">
                          {sectionNotes.map((m) => (
                            <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                              <div className="min-w-0">
                                <p className="font-medium text-ink">{m.title}</p>
                                <p className="text-xs text-muted">
                                  {m.fileName} · uploaded {formatIST(m.uploadedAt)}
                                </p>
                              </div>
                              <div className="flex gap-2">
                                <a href={`/files/material/${m.id}`} target="_blank" className={smallButton}>
                                  View
                                </a>
                                <a href={`/files/material/${m.id}?download=1`} className={smallButton}>
                                  Download
                                </a>
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                      {sectionTools?.(s.id)}
                    </div>

                    {/* Videos */}
                    <div>
                      <GroupHeading icon="videos" title="Videos" total={sectionVideos.length} tint="bg-accent/10 text-accent" />
                      {sectionVideos.length === 0 ? (
                        <EmptyState>No videos yet.</EmptyState>
                      ) : (
                        <div className="mt-2 space-y-3">
                          {sectionVideos.map((v) => (
                            <div key={v.id}>{videoView(v)}</div>
                          ))}
                        </div>
                      )}
                      {videoTools?.(s.id)}
                    </div>

                    {canEditContent && (
                      <div className="border-t border-line pt-4">
                        <SectionEditor sectionId={s.id} title={s.title} />
                      </div>
                    )}
                  </div>
                </details>
              );
            })}
          </div>
                {canEditContent && <AddSectionForm courseId={course.id} />}
              </>
            ),
          },
          {
            key: "assignments",
            label: "Assignments",
            note: String(assignments.length),
            content: (
              <Card title="Assignments">
                {assignments.length === 0 ? (
                  <EmptyState>No assignments yet.</EmptyState>
                ) : (
                  <ul className="divide-y divide-line">
                    {assignments.map((a) => (
                      <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                        <div>
                          <Link href={`/courses/${course.id}/assignments/${a.id}`} className="font-semibold text-ink hover:text-accent hover:underline">
                            {a.title}
                          </Link>
                          <p className="text-sm text-muted">
                            Due {formatIST(a.dueAt)} · {a.maxMarks} marks
                          </p>
                        </div>
                        {user.role === "student" && <StatusBadge status={statusOf(getSubmission(a.id, user.id))} />}
                      </li>
                    ))}
                  </ul>
                )}
                {assignmentTools}
                {assignmentTools}
              </Card>
            ),
          },
          {
            key: "live",
            label: "Live classes",
            note: classToday ? "Today" : String(coming.length),
            content: <LiveClassBox courseId={course.id} showEnded={user.role !== "student"} addForm={classTools} editor={classEditor} />,
          },
        ]}
      />
    </>
  );
}

const smallButton = "rounded-lg border border-line px-3 py-1 text-xs font-semibold text-ink transition hover:border-accent hover:text-accent";

// "1 lesson", "3 lessons"
function count(n: number, word: string) {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

// The card already shows the number, so "Part 1: Ethics" is shown as "Ethics". Only changes what is on screen.
function withoutNumber(title: string) {
  return title.replace(/^(part|section|module)\s*\d+\s*[:.\-–]\s*/i, "") || title;
}

// Small icon + title + count above each group.
function GroupHeading({ icon, title, total, tint }: { icon: IconName; title: string; total: number; tint: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${tint}`}>
        <Icon name={icon} />
      </span>
      <h3 className="text-sm font-bold uppercase tracking-wide text-ink">{title}</h3>
      <span className="rounded-full bg-subtle px-2 text-xs font-semibold text-muted">{total}</span>
    </div>
  );
}
