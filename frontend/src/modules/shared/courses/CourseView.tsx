import Link from "next/link";
import type { ReactNode } from "react";
import { getSubmission, listAssignments, statusOf } from "@/data/assignments";
import { getCourseContent, type Course } from "@/data/courses";
import { listMaterials } from "@/data/materials";
import { listVideos, type Video } from "@/data/videos";
import type { User } from "@/data/users";
import Breadcrumbs from "@/modules/shared/components/Breadcrumbs";
import StatusBadge from "@/modules/shared/components/StatusBadge";
import { formatIST } from "@/modules/shared/lib/dates";
import { dashboardPath } from "@/modules/shared/lib/session";

// The course page, the same for every role. Role-only parts are passed in from outside:
//   assignmentTools: shown under the assignment list (the teacher's "create assignment" form)
//   sectionTools:    shown under each section (the teacher's "upload notes" form)
//   lessonTools:     shown next to each lesson (the student's "mark complete" button)
//   videoView:       how one video is shown (student: the player, teacher/admin: the progress table)
//   videoTools:      shown under the videos of each section (the teacher's "add video" form)
export default function CourseView({
  user,
  course,
  assignmentTools,
  sectionTools,
  lessonTools,
  videoView,
  videoTools,
}: {
  user: User;
  course: Course;
  assignmentTools?: ReactNode;
  sectionTools?: (sectionId: number) => ReactNode;
  lessonTools?: (lessonId: number) => ReactNode; // the student's "mark complete" button
  videoView: (video: Video) => ReactNode;
  videoTools?: (sectionId: number) => ReactNode;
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
      <h1 className="text-2xl font-bold text-navy">{course.title}</h1>
      <p className="mt-1 text-gray-600">{course.description}</p>
      <p className="mt-1 text-sm text-gray-500">Teacher: {course.teacherName}</p>

      {/* Assignments */}
      <section className="mt-6 rounded-2xl bg-white p-5 shadow">
        <h2 className="text-lg font-bold text-navy">Assignments</h2>
        {assignments.length === 0 ? (
          <p className="mt-2 text-sm text-gray-500">No assignments yet.</p>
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

      {/* Sections: lessons and materials */}
      <div className="mt-4 space-y-4">
        {sections.map((s, i) => {
          const sectionMaterials = materials.filter((m) => m.sectionId === s.id);
          return (
            <section key={s.id} className="rounded-2xl bg-white p-5 shadow">
              <h2 className="text-lg font-bold text-navy">
                Section {i + 1}: {s.title}
              </h2>
              <ol className="mt-3 divide-y divide-gray-100">
                {s.lessons.map((l, j) => (
                  <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <div>
                      <p className="font-medium text-navy">
                        {i + 1}.{j + 1} {l.title}
                      </p>
                      <p className="text-sm text-gray-500">{l.description}</p>
                    </div>
                    {lessonTools?.(l.id)}
                  </li>
                ))}
              </ol>

              <h3 className="mt-4 text-sm font-bold uppercase tracking-wide text-gray-500">Videos</h3>
              {videos.filter((v) => v.sectionId === s.id).length === 0 ? (
                <p className="mt-1 text-sm text-gray-500">No videos yet.</p>
              ) : (
                <div className="mt-2 space-y-3">
                  {videos.filter((v) => v.sectionId === s.id).map((v) => (
                    <div key={v.id}>{videoView(v)}</div>
                  ))}
                </div>
              )}
              {videoTools?.(s.id)}

              <h3 className="mt-4 text-sm font-bold uppercase tracking-wide text-gray-500">Notes (PDF)</h3>
              {sectionMaterials.length === 0 ? (
                <p className="mt-1 text-sm text-gray-500">No notes uploaded yet.</p>
              ) : (
                <ul className="mt-1 divide-y divide-gray-100">
                  {sectionMaterials.map((m) => (
                    <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                      <div>
                        <p className="font-medium text-navy">{m.title}</p>
                        <p className="text-xs text-gray-500">
                          {m.fileName} · uploaded {formatIST(m.uploadedAt)}
                        </p>
                      </div>
                      <div className="flex gap-3 text-sm font-semibold">
                        <a href={`/files/material/${m.id}`} target="_blank" className="text-accent hover:underline">
                          View
                        </a>
                        <a href={`/files/material/${m.id}?download=1`} className="text-accent hover:underline">
                          Download
                        </a>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              {sectionTools?.(s.id)}
            </section>
          );
        })}
      </div>
    </>
  );
}
