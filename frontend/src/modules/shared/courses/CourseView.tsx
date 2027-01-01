import Link from "next/link";
import type { ReactNode } from "react";
import { getSubmission, listAssignments, statusOf } from "@/data/assignments";
import { getCourseContent, type Course } from "@/data/courses";
import type { LiveClass } from "@/data/liveClasses";
import { listMaterials } from "@/data/materials";
import { listVideos, type Video } from "@/data/videos";
import type { User } from "@/data/users";
import Breadcrumbs from "@/modules/shared/components/Breadcrumbs";
import CourseBadge from "@/modules/shared/components/CourseBadge";
import { AddLessonForm, AddSectionForm, LessonEditor, SectionEditor } from "./ContentForms";
import Icon, { type IconName } from "@/modules/shared/components/icons";
import StatusBadge from "@/modules/shared/components/StatusBadge";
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
      <header className="rounded-2xl border-t-4 border-accent bg-white p-6 shadow">
        <span className="inline-block rounded-full bg-orange/15 px-3 py-0.5 text-xs font-semibold text-navy">{course.category}</span>
        <div className="mt-3 flex items-center gap-3">
          <CourseBadge title={course.title} size={56} />
          <h1 className="min-w-0 break-words text-2xl font-bold text-navy">{course.title}</h1>
        </div>
        <p className="mt-1 text-gray-600">{course.description}</p>
        <p className="mt-3 text-sm text-gray-500">
          Teacher: <span className="font-medium text-navy">{course.teacherName}</span> · {count(sections.length, "section")} ·{" "}
          {count(course.lessonCount, "lesson")}
        </p>
      </header>

      <LiveClassBox courseId={course.id} showEnded={user.role !== "student"} addForm={classTools} editor={classEditor} />

      {/* Assignments */}
      <section className="mt-6 rounded-2xl bg-white p-5 shadow">
        <GroupHeading icon="assignments" title="Assignments" total={assignments.length} tint="bg-accent/10 text-accent" large />
        {assignments.length === 0 ? (
          <Empty>No assignments yet.</Empty>
        ) : (
          <ul className="mt-3 divide-y divide-gray-100">
            {assignments.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <Link href={`/courses/${course.id}/assignments/${a.id}`} className="font-semibold text-navy hover:text-accent hover:underline">
                    {a.title}
                  </Link>
                  <p className="text-sm text-gray-500">
                    Due {formatIST(a.dueAt)} · {a.maxMarks} marks
                  </p>
                </div>
                {user.role === "student" && <StatusBadge status={statusOf(getSubmission(a.id, user.id))} />}
              </li>
            ))}
          </ul>
        )}
        {assignmentTools}
      </section>

      {/* Course content: one collapsible card per section (the first one is open) */}
      <h2 className="mt-8 mb-3 text-lg font-bold text-navy">Course content</h2>
      {sections.length === 0 && <Empty>This course has no sections yet.{canEditContent && " Use \"Add section\" below to start."}</Empty>}
      <div className="space-y-4">
        {sections.map((s, i) => {
          const sectionNotes = materials.filter((m) => m.sectionId === s.id);
          const sectionVideos = videos.filter((v) => v.sectionId === s.id);
          return (
            <details key={s.id} open={i === 0} className="group overflow-hidden rounded-2xl bg-white shadow">
              <summary className="flex cursor-pointer list-none items-center gap-4 p-5 transition hover:bg-gray-50 [&::-webkit-details-marker]:hidden">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy text-sm font-bold text-white">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-navy">{withoutNumber(s.title)}</h3>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {count(s.lessons.length, "lesson")} · {count(sectionNotes.length, "note")} · {count(sectionVideos.length, "video")}
                  </p>
                </div>
                <Icon name="chevron" className="h-5 w-5 shrink-0 text-gray-400 transition group-open:rotate-180" />
              </summary>

              <div className="space-y-6 border-t border-gray-100 p-5">
                {/* Lessons */}
                <div>
                  <GroupHeading icon="lessons" title="Lessons" total={s.lessons.length} tint="bg-navy/5 text-navy" />
                  {s.lessons.length === 0 ? (
                    <Empty>No lessons in this section yet.</Empty>
                  ) : (
                    <ol className="mt-2 divide-y divide-gray-100">
                      {s.lessons.map((l, j) => (
                        <li key={l.id} className="flex flex-wrap items-start gap-x-3 py-2.5">
                          <span className="mt-0.5 w-10 shrink-0 rounded-md bg-gray-100 py-0.5 text-center text-xs font-semibold text-gray-600">
                            {i + 1}.{j + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-navy">{l.title}</p>
                            {l.description && <p className="line-clamp-2 text-sm text-gray-500">{l.description}</p>}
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
                    <Empty>No notes uploaded yet.</Empty>
                  ) : (
                    <ul className="mt-2 divide-y divide-gray-100">
                      {sectionNotes.map((m) => (
                        <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                          <div className="min-w-0">
                            <p className="font-medium text-navy">{m.title}</p>
                            <p className="text-xs text-gray-500">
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
                    <Empty>No videos yet.</Empty>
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
                  <div className="border-t border-gray-100 pt-4">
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
  );
}

const smallButton = "rounded-lg border border-gray-300 px-3 py-1 text-xs font-semibold text-navy transition hover:border-accent hover:text-accent";

// "1 lesson", "3 lessons"
function count(n: number, word: string) {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

// The card already shows the number, so "Part 1: Ethics" is shown as "Ethics". Only changes what is on screen.
function withoutNumber(title: string) {
  return title.replace(/^(part|section|module)\s*\d+\s*[:.\-–]\s*/i, "") || title;
}

// Small icon + title + count above each group.
function GroupHeading({ icon, title, total, tint, large }: { icon: IconName; title: string; total: number; tint: string; large?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${tint}`}>
        <Icon name={icon} />
      </span>
      <h3 className={large ? "text-lg font-bold text-navy" : "text-sm font-bold uppercase tracking-wide text-navy"}>{title}</h3>
      <span className="rounded-full bg-gray-100 px-2 text-xs font-semibold text-gray-600">{total}</span>
    </div>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="mt-2 rounded-lg border border-dashed border-gray-200 px-3 py-2 text-sm text-gray-500">{children}</p>;
}
