import { notFound, redirect } from "next/navigation";
import { getCoursesForUser } from "@/data/courses";
import { listAssignmentMarks, listExamMarks } from "@/data/marks";
import { getProfile } from "@/data/profiles";
import { getUserListItem } from "@/data/users";
import { adminSaveProfileAction } from "@/modules/admin/profileActions";
import { requireUser } from "@/modules/shared/lib/session";
import { studentAccess } from "@/modules/shared/students/access";
import ProfilePage from "@/modules/shared/students/ProfilePage";
import { tabsFor, type TabKey } from "@/modules/shared/students/ProfileTabs";
import { studentSaveProfileAction } from "@/modules/student/profileActions";
import ExamMarkForm from "@/modules/teacher/ExamMarkForm";
import ExamRowActions from "@/modules/teacher/ExamRowActions";

// A student's profile. The server decides who may open it: admin any student, a student only themselves,
// a teacher only students of their own courses (and then only the photo, name, education and marks).
export default async function Page({ params, searchParams }: PageProps<"/students/[id]">) {
  const viewer = await requireUser();
  const { id } = await params;
  const access = studentAccess(viewer, id);
  const user = access && getUserListItem(id);
  if (!access || !user) notFound();

  const wanted = (await searchParams).tab;
  if (viewer.role === "student" && wanted === "marks") redirect("/analysis?tab=marks"); // a student's marks are under My Progress
  const allowed = tabsFor(viewer, "personal").filter((t): t is Exclude<TabKey, "analysis"> => t !== "analysis");
  const tab = allowed.find((t) => t === wanted) ?? allowed[0];

  // Marks only from the courses this viewer may see (a teacher: their own courses).
  const courses = getCoursesForUser(viewer).filter((c) => access.courseIds.includes(c.id)).map((c) => ({ id: c.id, title: c.title }));
  const isTeacher = viewer.role === "teacher";

  return (
    <ProfilePage
      viewer={viewer}
      student={{ id, name: user.name, email: user.email, phone: user.phone }}
      profile={getProfile(id)}
      tab={tab}
      saveAction={viewer.role === "admin" ? adminSaveProfileAction : viewer.role === "student" ? studentSaveProfileAction : undefined}
      courses={courses}
      assignments={listAssignmentMarks(id, access.courseIds)}
      exams={listExamMarks(id, access.courseIds)}
      marksEditor={isTeacher ? <ExamMarkForm studentId={id} courses={courses} /> : undefined}
      examRowActions={isTeacher ? (exam) => <ExamRowActions exam={exam} /> : undefined}
    />
  );
}
