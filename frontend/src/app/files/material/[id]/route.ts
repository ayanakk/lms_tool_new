// Download a course material. Allowed: admin, the course's teacher, students enrolled in the course.
import { getCourseForUser } from "@/data/courses";
import { getMaterialFile } from "@/data/materials";
import { pdfResponse } from "@/modules/shared/lib/fileResponse";
import { getCurrentUser } from "@/modules/shared/lib/session";

export async function GET(request: Request, ctx: RouteContext<"/files/material/[id]">) {
  const user = await getCurrentUser();
  if (!user) return new Response("Please log in", { status: 401 });
  if (user.forcePasswordChange) return new Response("Please change your password first", { status: 403 });

  const { id } = await ctx.params;
  const file = getMaterialFile(Number(id));
  // Not found and not allowed look the same, so nothing is revealed.
  if (!file || !getCourseForUser(user, file.courseId)) return new Response("Not found", { status: 404 });

  const download = new URL(request.url).searchParams.has("download");
  return pdfResponse(file.storedName, file.fileName, download);
}
