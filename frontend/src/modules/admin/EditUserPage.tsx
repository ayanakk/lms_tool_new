import Link from "next/link";
import type { UserListItem } from "@/data/users";
import { formatDateIST } from "@/modules/shared/lib/dates";
import type { CourseOption } from "./CoursePicker";
import ResetPasswordForm from "./ResetPasswordForm";
import SiteAdminFrame from "./SiteAdminFrame";
import StatusForm from "./StatusForm";
import { UserStatusBadge } from "./UserBadges";
import UserForm from "./UserForm";

export default function EditUserPage({
  target,
  adminId,
  courses,
  assignedCourseIds,
}: {
  target: UserListItem;
  adminId: string;
  courses: CourseOption[];
  assignedCourseIds: number[];
}) {
  return (
    <SiteAdminFrame crumbs={[{ label: "Users", href: "/admin/site-administration/users" }, { label: target.name }]}>
      <div className="space-y-4">
        <section className="rounded-xl border border-line bg-surface p-5 shadow-sm">
          <h2 className="font-bold text-ink">{target.name}</h2>
          <p className="mb-4 text-sm text-muted">
            Created {formatDateIST(target.createdAt)}
            {target.role === "student" && (
              <> · <Link href={`/students/${target.id}`} className="font-semibold text-accent hover:underline">Open student profile (photo, parents, education, marks)</Link></>
            )}
          </p>
          <UserForm user={target} courses={courses} assignedCourseIds={assignedCourseIds} />
        </section>

        <section className="rounded-xl border border-line bg-surface p-5 shadow-sm">
          <h2 className="mb-4 font-bold text-ink">Reset password</h2>
          <ResetPasswordForm userId={target.id} />
        </section>

        <section className="rounded-xl border border-line bg-surface p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-3">
            <h2 className="font-bold text-ink">Account status</h2>
            <UserStatusBadge status={target.status} />
          </div>
          <StatusForm userId={target.id} userName={target.name} status={target.status} isSelf={target.id === adminId} />
        </section>
      </div>
    </SiteAdminFrame>
  );
}
