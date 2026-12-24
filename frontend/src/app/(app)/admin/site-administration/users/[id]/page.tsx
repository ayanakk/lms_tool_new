import { notFound } from "next/navigation";
import { listEnrolledCourseIds, listTaughtCourseIds } from "@/data/courses";
import { getUserListItem } from "@/data/users";
import { courseOptions } from "@/modules/admin/courseOptions";
import EditUserPage from "@/modules/admin/EditUserPage";
import { requireRole } from "@/modules/shared/lib/session";

export default async function Page({ params }: PageProps<"/admin/site-administration/users/[id]">) {
  const admin = await requireRole("admin");
  const { id } = await params;
  const target = getUserListItem(id); // never includes the password hash
  if (!target) notFound();

  // The courses this teacher teaches or this student is enrolled in (admins have none).
  const assigned = target.role === "teacher" ? listTaughtCourseIds(id) : target.role === "student" ? listEnrolledCourseIds(id) : [];
  return <EditUserPage target={target} adminId={admin.id} courses={courseOptions(admin)} assignedCourseIds={assigned} />;
}
