import Link from "next/link";
import type { Course } from "@/data/courses";
import { listActiveTeachers, listCategories, listCourseStudents, searchStudentsToEnrol } from "@/data/courses";
import { enrolStudentsAction, removeStudentsAction } from "./courseActions";
import CourseForm from "./CourseForm";
import Picker from "./Picker";
import SiteAdminFrame from "./SiteAdminFrame";
import TeacherForm from "./TeacherForm";
import { buttonClass } from "@/modules/shared/components/formStyles";

// Manage one course: details, teacher, and who is enrolled.
export default function CourseManagePage({ course, search, created }: { course: Course; search: string; created: boolean }) {
  const enrolled = listCourseStudents(course.id);
  const candidates = searchStudentsToEnrol(course.id, search);
  const base = `/admin/site-administration/courses/${course.id}`;

  return (
    <SiteAdminFrame active="courses" crumbs={[{ label: "Courses", href: "/admin/site-administration/courses" }, { label: course.title }]}>
      {created && (
        <p role="status" className="mb-4 rounded-lg border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-800">
          Course created. Now you can enrol students below.
        </p>
      )}
      <div className="space-y-4">
        <section className="rounded-xl border border-line bg-surface p-5 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-bold text-ink">Course details</h2>
            <Link href={`/courses/${course.id}`} className="text-sm font-semibold text-accent hover:underline">Open course page →</Link>
          </div>
          <CourseForm course={course} categories={listCategories()} />
        </section>

        <section className="rounded-xl border border-line bg-surface p-5 shadow-sm">
          <h2 className="mb-4 font-bold text-ink">Teacher</h2>
          <TeacherForm courseId={course.id} teacherId={course.teacherId} teachers={listActiveTeachers()} />
        </section>

        <section className="rounded-xl border border-line bg-surface p-5 shadow-sm">
          <h2 className="font-bold text-ink">Enrol students</h2>
          <form method="get" className="mt-3 flex flex-wrap items-end gap-3">
            <div className="min-w-[14rem] flex-1 sm:max-w-sm">
              <label htmlFor="q" className="mb-1 block text-xs font-semibold text-muted">Search name or email</label>
              <input id="q" name="q" defaultValue={search} maxLength={100} className="w-full rounded-lg border border-line px-3 py-2 text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/30" />
            </div>
            <button className={buttonClass}>Search</button>
            {search && <Link href={base} className="py-2 text-sm font-semibold text-accent hover:underline">Clear</Link>}
          </form>
          <div className="mt-4">
            <Picker
              action={enrolStudentsAction}
              hidden={{ courseId: String(course.id) }}
              field="studentId"
              items={candidates.map((s) => ({ id: s.id, label: s.name, sub: s.email }))}
              buttonLabel="Enrol selected students"
              emptyText={search ? "No students match your search (or they are already enrolled)." : "Every active student is already enrolled."}
            />
          </div>
        </section>

        <section className="rounded-xl border border-line bg-surface p-5 shadow-sm">
          <h2 className="font-bold text-ink">Enrolled students ({enrolled.length})</h2>
          <p className="mb-3 text-sm text-muted">Removing a student keeps their submissions and grades.</p>
          <Picker
            action={removeStudentsAction}
            hidden={{ courseId: String(course.id) }}
            field="studentId"
            items={enrolled.map((s) => ({ id: s.id, label: s.name, sub: s.email }))}
            buttonLabel="Remove selected students"
            confirmText="Remove the ticked students from this course? Their submissions and grades are kept."
            emptyText="No students are enrolled yet."
          />
        </section>
      </div>
    </SiteAdminFrame>
  );
}
