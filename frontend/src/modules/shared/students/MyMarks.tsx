// The student's own "Marks" tab under My Progress. It only ever shows the logged-in student's marks.
import { getCoursesForUser } from "@/data/courses";
import { listAssignmentMarks, listExamMarks } from "@/data/marks";
import type { User } from "@/data/users";
import Breadcrumbs from "@/modules/shared/components/Breadcrumbs";
import { dashboardPath } from "@/modules/shared/lib/session";
import MarksTab from "./MarksTab";
import ProfileTabs from "./ProfileTabs";

export default function MyMarks({ user }: { user: User }) {
  // For a student these are the active courses they are enrolled in.
  const courses = getCoursesForUser(user).map((c) => ({ id: c.id, title: c.title }));
  const ids = courses.map((c) => c.id);

  return (
    <>
      <Breadcrumbs items={[{ label: "Dashboard", href: dashboardPath(user.role) }, { label: "My progress" }]} />
      <h1 className="text-2xl font-bold text-navy">My progress</h1>
      <ProfileTabs viewer={user} studentId={user.id} active="marks" />
      <MarksTab courses={courses} assignments={listAssignmentMarks(user.id, ids)} exams={listExamMarks(user.id, ids)} />
    </>
  );
}
