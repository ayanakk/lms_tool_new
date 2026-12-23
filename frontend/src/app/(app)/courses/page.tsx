import CoursesList from "@/modules/shared/courses/CoursesList";
import { requireUser } from "@/modules/shared/lib/session";

export default async function Page() {
  const user = await requireUser();
  return <CoursesList user={user} />;
}
