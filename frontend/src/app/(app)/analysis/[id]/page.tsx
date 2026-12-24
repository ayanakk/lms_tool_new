import { notFound, redirect } from "next/navigation";
import { getStudentLabel } from "@/data/analysis";
import { analyse, readFilters } from "@/modules/shared/analysis/access";
import StudentProfile from "@/modules/shared/analysis/StudentProfile";
import { requireUser } from "@/modules/shared/lib/session";

// One student's analysis. The server decides: a student only their own, a teacher only students of their own courses, admin all.
export default async function Page({ params, searchParams }: PageProps<"/analysis/[id]">) {
  const user = await requireUser();
  const { id } = await params;
  if (user.role === "student") redirect("/analysis"); // students only ever have their own page

  const filters = readFilters(await searchParams);
  const analysis = analyse(user, id, filters);
  const student = getStudentLabel(id);
  if (!analysis || !student) notFound();
  return <StudentProfile viewer={user} studentId={id} studentName={student.name} analysis={analysis} filters={filters} />;
}
