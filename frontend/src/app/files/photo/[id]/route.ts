// A student's photo. Allowed: admin, the student themselves, and a teacher of one of the student's courses.
// Everyone else gets "not found". The file is stored privately and is never reachable by its file name.
import { getPhotoName } from "@/data/profiles";
import { imageResponse } from "@/modules/shared/lib/fileResponse";
import { getCurrentUser } from "@/modules/shared/lib/session";
import { studentAccess } from "@/modules/shared/students/access";

export async function GET(_request: Request, ctx: RouteContext<"/files/photo/[id]">) {
  const user = await getCurrentUser();
  if (!user) return new Response("Please log in", { status: 401 });
  if (user.forcePasswordChange) return new Response("Please change your password first", { status: 403 });

  const { id } = await ctx.params;
  if (!studentAccess(user, id)) return new Response("Not found", { status: 404 });
  const stored = getPhotoName(id);
  if (!stored) return new Response("Not found", { status: 404 });
  return imageResponse(stored);
}
