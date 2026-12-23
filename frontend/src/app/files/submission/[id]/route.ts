// Download a student's submission. Allowed: admin, the course's teacher, and the student who submitted it.
// Other students are always refused.
import { getSubmissionById } from "@/data/assignments";
import { getCourseForUser } from "@/data/courses";
import { pdfResponse } from "@/modules/shared/lib/fileResponse";
import { getCurrentUser } from "@/modules/shared/lib/session";

export async function GET(request: Request, ctx: RouteContext<"/files/submission/[id]">) {
  const user = await getCurrentUser();
  if (!user) return new Response("Please log in", { status: 401 });
  if (user.forcePasswordChange) return new Response("Please change your password first", { status: 403 });

  const { id } = await ctx.params;
  const submission = getSubmissionById(Number(id));
  if (!submission || !getCourseForUser(user, submission.courseId)) return new Response("Not found", { status: 404 });
  if (user.role === "student" && submission.studentId !== user.id) return new Response("Not found", { status: 404 });

  const download = new URL(request.url).searchParams.has("download");
  return pdfResponse(submission.storedName, submission.fileName, download);
}
