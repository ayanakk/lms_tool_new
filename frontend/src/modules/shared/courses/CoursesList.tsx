import Link from "next/link";
import { getCoursesForUser } from "@/data/courses";
import type { User } from "@/data/users";
import Breadcrumbs from "@/modules/shared/components/Breadcrumbs";
import { dashboardPath } from "@/modules/shared/lib/session";

// "My Courses" (or "All Courses" for admin): course cards for the courses this user may see.
export default function CoursesList({ user }: { user: User }) {
  const courses = getCoursesForUser(user); // only the courses this user may see
  const title = user.role === "admin" ? "All Courses" : "My Courses";

  return (
    <>
      <Breadcrumbs items={[{ label: "Dashboard", href: dashboardPath(user.role) }, { label: title }]} />
      <h1 className="text-2xl font-bold text-navy">{title}</h1>

      {courses.length === 0 ? (
        <p className="mt-6 rounded-2xl bg-white p-6 text-gray-600 shadow">
          {user.role === "student" ? "You are not enrolled in any course yet." : "No courses to show."}
        </p>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {courses.map((c) => (
            <div key={c.id} className="flex flex-col rounded-2xl border-t-4 border-accent bg-white p-5 shadow">
              <span className="w-fit rounded-full bg-orange/15 px-3 py-0.5 text-xs font-semibold text-accent-dark">
                {c.region}
              </span>
              <h2 className="mt-3 text-xl font-bold text-navy">{c.title}</h2>
              <p className="mt-1 flex-1 text-sm text-gray-600">{c.description}</p>
              <p className="mt-4 text-sm text-gray-500">
                {c.sectionCount} sections · {c.lessonCount} lessons
                {user.role !== "student" && ` · ${c.studentCount} students`}
              </p>
              {user.role !== "teacher" && <p className="text-sm text-gray-500">Teacher: {c.teacherName}</p>}
              <Link
                href={`/courses/${c.id}`}
                className="mt-4 rounded-lg bg-accent py-2 text-center text-sm font-semibold text-white hover:bg-accent-dark"
              >
                Open course
              </Link>
            </div>
          ))}
        </div>
      )}
      <p className="mt-6 text-xs text-gray-400">Demo courses for the prototype.</p>
    </>
  );
}
