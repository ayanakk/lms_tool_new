import Link from "next/link";
import { getWaitingSubmissions } from "@/data/assignments";
import type { User } from "@/data/users";
import DashboardView from "@/modules/shared/components/DashboardView";
import ListCard from "@/modules/shared/components/ListCard";
import { formatIST } from "@/modules/shared/lib/dates";

export default function TeacherDashboard({ user }: { user: User }) {
  const waiting = getWaitingSubmissions(user.id);

  return (
    <DashboardView user={user} title="Teacher Dashboard">
      <div className="mt-6">
        <ListCard title="Submissions waiting to be graded" empty="No submissions are waiting." isEmpty={waiting.length === 0}>
          {waiting.map((w, i) => (
            <li key={i} className="py-3">
              <Link href={`/courses/${w.courseId}/assignments/${w.assignmentId}`} className="font-semibold text-navy hover:text-accent hover:underline">
                {w.studentName}: {w.title}
              </Link>
              <p className="text-sm text-gray-500">
                {w.courseTitle} · Submitted {formatIST(w.submittedAt)}
                {w.isLate && <span className="font-semibold text-accent-dark"> (late)</span>}
              </p>
            </li>
          ))}
        </ListCard>
      </div>
    </DashboardView>
  );
}
