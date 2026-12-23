import Link from "next/link";
import { getPendingAssignments, getRecentGrades } from "@/data/assignments";
import type { User } from "@/data/users";
import DashboardView from "@/modules/shared/components/DashboardView";
import ListCard from "@/modules/shared/components/ListCard";
import { formatIST } from "@/modules/shared/lib/dates";

export default function StudentDashboard({ user }: { user: User }) {
  const pending = getPendingAssignments(user.id);
  const grades = getRecentGrades(user.id);
  const now = new Date().toISOString();

  return (
    <DashboardView user={user} title="Student Dashboard">
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <ListCard title="Pending assignments" empty="Nothing to submit right now." isEmpty={pending.length === 0}>
          {pending.map((a) => (
            <li key={a.id} className="py-3">
              <Link href={`/courses/${a.courseId}/assignments/${a.id}`} className="font-semibold text-navy hover:text-accent hover:underline">
                {a.title}
              </Link>
              <p className="text-sm text-gray-500">
                {a.courseTitle} · Due {formatIST(a.dueAt)}
                {a.dueAt < now && <span className="font-semibold text-accent-dark"> (overdue)</span>}
              </p>
            </li>
          ))}
        </ListCard>
        <ListCard title="Recent grades" empty="No graded work yet." isEmpty={grades.length === 0}>
          {grades.map((g) => (
            <li key={g.assignmentId} className="py-3">
              <Link href={`/courses/${g.courseId}/assignments/${g.assignmentId}`} className="font-semibold text-navy hover:text-accent hover:underline">
                {g.title}
              </Link>
              <p className="text-sm text-gray-500">
                {g.courseTitle} · {g.marks} / {g.maxMarks} marks
              </p>
            </li>
          ))}
        </ListCard>
      </div>
    </DashboardView>
  );
}
