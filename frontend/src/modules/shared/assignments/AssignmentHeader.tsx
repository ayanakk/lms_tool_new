import type { Assignment } from "@/data/assignments";
import type { Course } from "@/data/courses";
import type { User } from "@/data/users";
import Breadcrumbs from "@/modules/shared/components/Breadcrumbs";
import { formatIST } from "@/modules/shared/lib/dates";
import { dashboardPath } from "@/modules/shared/lib/session";

// Breadcrumbs, title, due date and instructions. The same for every role.
export default function AssignmentHeader({ user, course, assignment }: { user: User; course: Course; assignment: Assignment }) {
  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Dashboard", href: dashboardPath(user.role) },
          { label: user.role === "admin" ? "All Courses" : "My Courses", href: "/courses" },
          { label: course.title, href: `/courses/${course.id}` },
          { label: assignment.title },
        ]}
      />
      <h1 className="text-2xl font-bold text-navy">{assignment.title}</h1>
      <p className="mt-1 text-sm text-gray-500">
        Due {formatIST(assignment.dueAt)} · Maximum marks: {assignment.maxMarks}
      </p>
      <div className="mt-4 rounded-2xl bg-white p-5 shadow">
        <h2 className="text-sm font-bold uppercase tracking-wide text-gray-500">Instructions</h2>
        <p className="mt-2 whitespace-pre-wrap text-navy">{assignment.instructions}</p>
      </div>
    </>
  );
}
