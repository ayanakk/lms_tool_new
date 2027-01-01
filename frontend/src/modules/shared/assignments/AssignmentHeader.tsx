import type { Assignment } from "@/data/assignments";
import type { Course } from "@/data/courses";
import type { User } from "@/data/users";
import Card from "@/modules/shared/components/ui/Card";
import PageHeader from "@/modules/shared/components/ui/PageHeader";
import { formatIST } from "@/modules/shared/lib/dates";
import { dashboardPath } from "@/modules/shared/lib/session";

// Breadcrumbs, title, due date and instructions. The same for every role.
// `aside` sits beside the instructions on wide screens (the student's own submission).
export default function AssignmentHeader({
  user,
  course,
  assignment,
  aside,
}: {
  user: User;
  course: Course;
  assignment: Assignment;
  aside?: React.ReactNode;
}) {
  return (
    <>
      <PageHeader
        crumbs={[
          { label: "Dashboard", href: dashboardPath(user.role) },
          { label: user.role === "admin" ? "All Courses" : "My Courses", href: "/courses" },
          { label: course.title, href: `/courses/${course.id}` },
          { label: assignment.title },
        ]}
        title={assignment.title}
        note={`Due ${formatIST(assignment.dueAt)} · Maximum marks: ${assignment.maxMarks}`}
      />
      <div className={`grid items-start gap-4 ${aside ? "lg:grid-cols-[minmax(0,1fr)_24rem]" : ""}`}>
        <Card title="Instructions" className="min-w-0">
          <p className="whitespace-pre-wrap break-words text-ink">{assignment.instructions}</p>
        </Card>
        {aside}
      </div>
    </>
  );
}
