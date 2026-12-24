"use server";
// Any logged-in user can mark their own announcements as read. It only ever changes their own read marks.
import { markAllRead } from "@/data/announcements";
import { refreshPages } from "@/modules/shared/lib/actionHelpers";
import { getCurrentUser } from "@/modules/shared/lib/session";

export async function markAllReadAction() {
  const user = await getCurrentUser();
  if (!user || user.forcePasswordChange) return;
  markAllRead(user);
  refreshPages();
}
