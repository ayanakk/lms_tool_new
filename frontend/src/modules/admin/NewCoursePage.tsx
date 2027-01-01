import { listActiveTeachers, listCategories } from "@/data/courses";
import CourseForm from "./CourseForm";
import SiteAdminFrame from "./SiteAdminFrame";

export default function NewCoursePage() {
  return (
    <SiteAdminFrame active="courses" crumbs={[{ label: "Courses", href: "/admin/site-administration/courses" }, { label: "Add course" }]}>
      <section className="rounded-xl border border-line bg-surface p-5 shadow-sm">
        <h2 className="mb-4 font-bold text-ink">Add course</h2>
        <CourseForm categories={listCategories()} teachers={listActiveTeachers()} />
      </section>
    </SiteAdminFrame>
  );
}
