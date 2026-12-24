import { notFound } from "next/navigation";
import { getCourseById } from "@/data/courses";
import CourseManagePage from "@/modules/admin/CourseManagePage";
import { requireRole } from "@/modules/shared/lib/session";

export default async function Page({ params, searchParams }: PageProps<"/admin/site-administration/courses/[id]">) {
  await requireRole("admin");
  const { id } = await params;
  const course = getCourseById(Number(id));
  if (!course) notFound();

  const query = await searchParams;
  const pick = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  return <CourseManagePage course={course} search={pick(query.q).trim().slice(0, 100)} created={pick(query.notice) === "created"} />;
}
