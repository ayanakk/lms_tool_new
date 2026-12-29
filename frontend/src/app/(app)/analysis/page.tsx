import { notFound } from "next/navigation";
import { getStudentLabel } from "@/data/analysis";
import { analyse, readFilters } from "@/modules/shared/analysis/access";
import AnalysisList from "@/modules/shared/analysis/AnalysisList";
import StudentProfile from "@/modules/shared/analysis/StudentProfile";
import { requireUser } from "@/modules/shared/lib/session";
import MyMarks from "@/modules/shared/students/MyMarks";

// A student sees their own progress (analysis and marks) here. A teacher or admin sees the list of students they may look at.
export default async function Page({ searchParams }: PageProps<"/analysis">) {
  const user = await requireUser();
  const params = await searchParams;
  if (user.role === "student" && params.tab === "marks") return <MyMarks user={user} />;
  const filters = readFilters(params);
  if (user.role !== "student") return <AnalysisList viewer={user} filters={filters} />;

  const analysis = analyse(user, user.id, { ...filters, courseId: 0, from: "", to: "", batchId: 0 });
  if (!analysis) notFound();
  return <StudentProfile viewer={user} studentId={user.id} studentName={getStudentLabel(user.id)?.name} analysis={analysis} filters={{ courseId: 0, batchId: 0, from: "", to: "" }} />;
}
