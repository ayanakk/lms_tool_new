import Link from "next/link";
import { getCoursesForUser } from "@/data/courses";
import type { User } from "@/data/users";
import SiteAdminFrame from "./SiteAdminFrame";
import { buttonStyle } from "@/modules/shared/components/formStyles";

// Site Administration > Courses: every course (also hidden ones) in a table.
export default function CoursesAdminPage({ admin }: { admin: User }) {
  const courses = getCoursesForUser(admin);
  return (
    <SiteAdminFrame active="courses" crumbs={[{ label: "Courses" }]}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-ink">Courses</h2>
        <Link href="/admin/site-administration/courses/new" className={buttonStyle("key")}>
          Add course
        </Link>
      </div>
      <div className="mt-4 relative overflow-x-auto rounded-2xl bg-surface shadow">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Teacher</th>
              <th className="px-4 py-3">Students</th>
              <th className="px-4 py-3">Visibility</th>
              <th className="px-4 py-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {courses.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3 font-medium text-ink">
                  <Link href={`/admin/site-administration/courses/${c.id}`} className="hover:text-accent hover:underline">{c.title}</Link>
                </td>
                <td className="px-4 py-3 text-muted">{c.category}</td>
                <td className="px-4 py-3 text-muted">{c.teacherName}</td>
                <td className="px-4 py-3 text-muted">{c.studentCount}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-3 py-0.5 text-xs font-semibold ${c.status === "active" ? "bg-green-100 text-green-800" : "bg-subtle text-ink"}`}>
                    {c.status === "active" ? "Active" : "Hidden"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/admin/site-administration/courses/${c.id}`} className="font-semibold text-accent hover:underline">Manage</Link>
                </td>
              </tr>
            ))}
            {courses.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-muted">There are no courses yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </SiteAdminFrame>
  );
}
