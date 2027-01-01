import { listActiveTeachers, listCategories } from "@/data/courses";
import CourseForm from "./CourseForm";
import SiteAdminFrame from "./SiteAdminFrame";

export default function NewCoursePage() {
  return (
    <SiteAdminFrame active="courses" crumbs={[{ label: "Courses", href: "/admin/site-administration/courses" }, { label: "Add course" }]}>
      <section className="rounded-2xl bg-surface p-5 shadow">
        <h2 className="mb-4 text-lg font-bold text-ink">Add course</h2>
        <CourseForm categories={listCategories()} teachers={listActiveTeachers()} />
      </section>
    </SiteAdminFrame>
  );
}
