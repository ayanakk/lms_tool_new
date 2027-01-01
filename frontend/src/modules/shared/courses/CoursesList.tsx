import Link from "next/link";
import { getCoursesForUser, listCategories } from "@/data/courses";
import type { User } from "@/data/users";
import Breadcrumbs from "@/modules/shared/components/Breadcrumbs";
import CourseBadge from "@/modules/shared/components/CourseBadge";
import { buttonClass, buttonStyle, inputClass } from "@/modules/shared/components/formStyles";
import { dashboardPath } from "@/modules/shared/lib/session";

type Params = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

// "My Courses" (or "All Courses" for admin): course cards for the courses this user may see, with search and a category filter.
// Admin always gets the search and filter. Teachers and students get them only with more than 6 courses.
// manageHref: the admin route passes this in to get a "Manage" button (shared code must not import the admin module).
export default function CoursesList({
  user,
  params = {},
  manageHref,
}: {
  user: User;
  params?: Params;
  manageHref?: (courseId: number) => string;
}) {
  const showFilter = user.role === "admin" || getCoursesForUser(user).length > 6; // count before filtering
  const search = showFilter ? first(params.q).trim().slice(0, 100) : "";
  const category = showFilter && listCategories().includes(first(params.category)) ? first(params.category) : "";
  const courses = getCoursesForUser(user, { search, category }); // only the courses this user may see
  const title = user.role === "admin" ? "All Courses" : "My Courses";
  const filtering = !!(search || category);

  return (
    <>
      <Breadcrumbs items={[{ label: "Dashboard", href: dashboardPath(user.role) }, { label: title }]} />
      <h1 className="text-2xl font-bold text-navy">{title}</h1>

      {showFilter && (
        // A normal GET form, so it also works without JavaScript
        <form method="get" className="mt-4 grid gap-3 rounded-2xl bg-white p-4 shadow sm:grid-cols-[1fr_12rem_auto]">
          <div>
            <label htmlFor="q" className="mb-1 block text-xs font-semibold text-gray-600">
              {user.role === "admin" ? "Search title or teacher" : "Search course title"}
            </label>
            <input id="q" name="q" defaultValue={search} maxLength={100} className={inputClass} />
          </div>
          <div>
            <label htmlFor="category" className="mb-1 block text-xs font-semibold text-gray-600">Category</label>
            <select id="category" name="category" defaultValue={category} className={inputClass}>
              <option value="">All categories</option>
              {listCategories().map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end gap-3">
            <button className={buttonClass}>Apply</button>
            {filtering && (
              <Link href="/courses" className="py-2 text-sm font-semibold text-accent hover:underline">Clear</Link>
            )}
          </div>
        </form>
      )}

      {courses.length === 0 ? (
        <p className="mt-6 rounded-2xl bg-white p-6 text-gray-600 shadow">
          {filtering
            ? "No courses match your search or filter."
            : user.role === "student"
              ? "You are not enrolled in any course yet."
              : "No courses to show."}
        </p>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {courses.map((c) => (
            <div key={c.id} className="flex flex-col rounded-2xl border-t-4 border-accent bg-white p-5 shadow">
              <div className="flex flex-wrap gap-2">
                <span className="w-fit rounded-full bg-orange/15 px-3 py-0.5 text-xs font-semibold text-accent-dark">
                  {c.category}
                </span>
                {c.status === "hidden" && (
                  <span className="w-fit rounded-full bg-gray-200 px-3 py-0.5 text-xs font-semibold text-gray-800">
                    Hidden from students
                  </span>
                )}
              </div>
              <div className="mt-3 flex items-center gap-3">
                <CourseBadge title={c.title} size={56} />
                <h2 className="min-w-0 break-words text-xl font-bold text-navy">{c.title}</h2>
              </div>
              <p className="mt-1 flex-1 text-sm text-gray-600">{c.description}</p>
              <p className="mt-4 text-sm text-gray-500">
                {c.sectionCount} sections · {c.lessonCount} lessons
                {user.role !== "student" && ` · ${c.studentCount} students`}
              </p>
              {user.role !== "teacher" && <p className="text-sm text-gray-500">Teacher: {c.teacherName}</p>}
              <div className="mt-4 flex gap-2">
                <Link
                  href={`/courses/${c.id}`}
                  className={`${buttonStyle()} flex-1`}
                >
                  Open course
                </Link>
                {manageHref && (
                  <Link
                    href={manageHref(c.id)}
                    className={`${buttonStyle("normal")} flex-1`}
                  >
                    Manage
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      <p className="mt-6 text-xs text-gray-400">Demo courses.</p>
    </>
  );
}
