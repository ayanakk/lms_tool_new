import Link from "next/link";
import { getCoursesForUser, listCategories } from "@/data/courses";
import type { User } from "@/data/users";
import CourseBadge from "@/modules/shared/components/CourseBadge";
import { buttonClass, buttonStyle, inputClass } from "@/modules/shared/components/formStyles";
import EmptyState from "@/modules/shared/components/ui/EmptyState";
import PageHeader from "@/modules/shared/components/ui/PageHeader";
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
      <PageHeader crumbs={[{ label: "Dashboard", href: dashboardPath(user.role) }, { label: title }]} title={title} />

      {showFilter && (
        // A normal GET form, so it also works without JavaScript
        <form method="get" className="mb-4 grid gap-3 rounded-xl border border-line bg-surface p-4 shadow-sm sm:grid-cols-[1fr_12rem_auto]">
          <div>
            <label htmlFor="q" className="mb-1 block text-xs font-semibold text-muted">
              {user.role === "admin" ? "Search title or teacher" : "Search course title"}
            </label>
            <input id="q" name="q" defaultValue={search} maxLength={100} className={inputClass} />
          </div>
          <div>
            <label htmlFor="category" className="mb-1 block text-xs font-semibold text-muted">Category</label>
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
        <EmptyState>
          {filtering
            ? "No courses match your search or filter."
            : user.role === "student"
              ? "You are not enrolled in any course yet."
              : "No courses to show."}
        </EmptyState>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {courses.map((c) => (
            <div key={c.id} className="flex flex-col rounded-xl border border-line border-t-4 border-t-accent bg-surface p-5 shadow-sm transition hover:shadow-md">
              <div className="flex items-center gap-3">
                <CourseBadge title={c.title} size={56} />
                <div className="min-w-0 break-words">
                  <h2 className="text-lg font-bold text-ink">{c.title}</h2>
                  <div className="mt-1 flex flex-wrap gap-2">
                    <span className="rounded-full bg-orange/15 px-3 py-0.5 text-xs font-semibold text-danger">{c.category}</span>
                    {c.status === "hidden" && <span className="rounded-full bg-subtle px-3 py-0.5 text-xs font-semibold text-ink">Hidden from students</span>}
                  </div>
                </div>
              </div>
              <p className="mt-3 flex-1 text-sm text-muted">{c.description}</p>
              <p className="mt-4 text-sm text-muted">
                {c.sectionCount} sections · {c.lessonCount} lessons
                {user.role !== "student" && ` · ${c.studentCount} students`}
              </p>
              {user.role !== "teacher" && <p className="text-sm text-muted">Teacher: {c.teacherName}</p>}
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
      <p className="mt-6 text-xs text-muted">Demo courses.</p>
    </>
  );
}
