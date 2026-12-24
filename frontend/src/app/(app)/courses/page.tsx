import CoursesList from "@/modules/shared/courses/CoursesList";
import { requireUser } from "@/modules/shared/lib/session";

export default async function Page({ searchParams }: PageProps<"/courses">) {
  const user = await requireUser();
  // Only the admin gets the "Manage" button (the admin actions and pages check the role again).
  const manageHref = user.role === "admin" ? (id: number) => `/admin/site-administration/courses/${id}` : undefined;
  return <CoursesList user={user} params={await searchParams} manageHref={manageHref} />;
}
