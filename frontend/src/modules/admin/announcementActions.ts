"use server";
// Admin-only: write an announcement for everyone, one role, or one course.
import { logActivity } from "@/data/activity";
import { createAnnouncement } from "@/data/announcements";
import { getCourseById } from "@/data/courses";
import { NOT_ALLOWED, refreshPages, text, userWithRole } from "@/modules/shared/lib/actionHelpers";
import type { ActionState } from "@/modules/shared/lib/actionState";

export async function createAnnouncementAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await userWithRole("admin");
  if (!admin) return NOT_ALLOWED;

  const title = text(formData, "title");
  const body = text(formData, "body");
  const audience = text(formData, "audience"); // "all", "role:teacher" or "course:3"
  const values = { title, body, audience };
  if (!title || title.length > 120) return { error: "Please enter a title (up to 120 characters).", values };
  if (!body || body.length > 2000) return { error: "Please enter a message (up to 2000 characters).", values };

  const [kind, rest] = audience.split(":");
  let who = "everyone";
  if (audience === "all") {
    createAnnouncement({ title, body, audience: "all", role: null, courseId: null, createdBy: admin.id });
  } else if (kind === "role" && ["admin", "teacher", "student"].includes(rest)) {
    createAnnouncement({ title, body, audience: "role", role: rest as "admin" | "teacher" | "student", courseId: null, createdBy: admin.id });
    who = `all ${rest}s`;
  } else if (kind === "course" && getCourseById(Number(rest))) {
    const course = getCourseById(Number(rest))!;
    createAnnouncement({ title, body, audience: "course", role: null, courseId: course.id, createdBy: admin.id });
    who = `course "${course.title}"`;
  } else {
    return { error: "Please choose who should see this announcement.", values };
  }

  logActivity(admin, "Announcement published", `"${title}" for ${who}`);
  refreshPages();
  return { success: "Announcement published." };
}
