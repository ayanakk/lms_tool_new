import { notFound } from "next/navigation";
import { getCourseForUser } from "@/data/courses";
import CourseView from "@/modules/shared/courses/CourseView";
import { requireUser } from "@/modules/shared/lib/session";
import NewAssignmentForm from "@/modules/teacher/NewAssignmentForm";
import UploadMaterialForm from "@/modules/teacher/UploadMaterialForm";

export default async function Page({ params }: PageProps<"/courses/[id]">) {
  const user = await requireUser();
  const { id } = await params;

  // The server checks access: a course this user may not see gives the same "not found" as a missing one.
  const course = getCourseForUser(user, Number(id));
  if (!course) notFound();

  // Only teachers get the forms (the server actions check the role again).
  const isTeacher = user.role === "teacher";
  return (
    <CourseView
      user={user}
      course={course}
      assignmentTools={isTeacher ? <NewAssignmentForm courseId={course.id} /> : null}
      sectionTools={isTeacher ? (sectionId) => <UploadMaterialForm sectionId={sectionId} /> : undefined}
    />
  );
}
