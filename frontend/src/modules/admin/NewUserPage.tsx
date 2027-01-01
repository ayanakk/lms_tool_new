import type { CourseOption } from "./CoursePicker";
import SiteAdminFrame from "./SiteAdminFrame";
import UserForm from "./UserForm";

export default function NewUserPage({ courses }: { courses: CourseOption[] }) {
  return (
    <SiteAdminFrame crumbs={[{ label: "Users", href: "/admin/site-administration/users" }, { label: "Add user" }]}>
      <div className="rounded-2xl bg-surface p-5 shadow">
        <h2 className="mb-4 text-lg font-bold text-ink">Add user</h2>
        <UserForm courses={courses} />
      </div>
    </SiteAdminFrame>
  );
}
