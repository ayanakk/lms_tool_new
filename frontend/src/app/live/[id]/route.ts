// Joining a live class. Only the course's enrolled students, its teacher and admin are forwarded to the meeting link,
// and only from 10 minutes before the class until it ends.
import { getCourseForUser } from "@/data/courses";
import { getLiveClass } from "@/data/liveClasses";
import { getCurrentUser } from "@/modules/shared/lib/session";
import { classTimes } from "@/modules/shared/live/rules";

export async function GET(_request: Request, ctx: RouteContext<"/live/[id]">) {
  const user = await getCurrentUser();
  if (!user) return new Response("Please log in", { status: 401 });
  if (user.forcePasswordChange) return new Response("Please change your password first", { status: 403 });

  const { id } = await ctx.params;
  const liveClass = getLiveClass(Number(id));
  // Not found and not allowed look the same, so nothing is revealed.
  if (!liveClass || !getCourseForUser(user, liveClass.courseId)) return new Response("Not found", { status: 404 });

  const { opensAt, endsAt } = classTimes(liveClass);
  const now = Date.now();
  if (now < opensAt) return new Response("This class is not open yet. You can join 10 minutes before it starts.", { status: 403 });
  if (now >= endsAt) return new Response("This class has ended.", { status: 403 });

  return new Response(null, { status: 307, headers: { Location: liveClass.link, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
}
