import { notFound } from "next/navigation";
import { getAssignment } from "@/data/assignments";
import { getCourseForUser } from "@/data/courses";
import AdminSubmissions from "@/modules/admin/AdminSubmissions";
import AssignmentHeader from "@/modules/shared/assignments/AssignmentHeader";
import { requireUser } from "@/modules/shared/lib/session";
import MySubmission from "@/modules/student/MySubmission";
import TeacherGrading from "@/modules/teacher/TeacherGrading";

export default async function Page({ params }: PageProps<"/courses/[id]/assignments/[aid]">) {
  const user = await requireUser();
  const { id, aid } = await params;

  // Same access rule as the course page, then check the assignment belongs to this course.
  const course = getCourseForUser(user, Number(id));
  const assignment = getAssignment(Number(aid));
  if (!course || !assignment || assignment.courseId !== course.id) notFound();

  return (
    <>
      <AssignmentHeader
        user={user}
        course={course}
        assignment={assignment}
        aside={user.role === "student" ? <MySubmission user={user} assignment={assignment} /> : null}
      />
      {user.role === "teacher" && <TeacherGrading assignment={assignment} />}
      {user.role === "admin" && <AdminSubmissions assignment={assignment} />}
    </>
  );
}
