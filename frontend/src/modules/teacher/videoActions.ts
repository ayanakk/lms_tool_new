"use server";
// Teacher-only server actions for videos: add and remove a YouTube video in one of their own courses.
import { logActivity } from "@/data/activity";
import { getCourseForUser } from "@/data/courses";
import { getSectionCourseId } from "@/data/materials";
import { addVideo, getVideo, removeVideo } from "@/data/videos";
import { NOT_ALLOWED, refreshPages, text, userWithRole } from "@/modules/shared/lib/actionHelpers";
import type { ActionState } from "@/modules/shared/lib/actionState";
import { parseYouTubeId } from "@/modules/shared/videos/youtube";

export async function addVideoAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await userWithRole("teacher");
  if (!user) return NOT_ALLOWED;

  const sectionId = Number(text(formData, "sectionId"));
  const courseId = getSectionCourseId(sectionId);
  if (!courseId || !getCourseForUser(user, courseId)) return NOT_ALLOWED; // not this teacher's course

  const title = text(formData, "title");
  if (!title || title.length > 120) return { error: "Please enter a title (up to 120 characters)." };

  const youtubeId = parseYouTubeId(text(formData, "link"));
  if (!youtubeId) return { error: "This is not a valid YouTube video link. Use a link like https://www.youtube.com/watch?v=... or https://youtu.be/..." };

  addVideo(sectionId, title, youtubeId, user.id);
  logActivity(user, "Video added", `"${title}" (course ${courseId})`);
  refreshPages();
  return { success: "Video added." };
}

export async function removeVideoAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await userWithRole("teacher");
  if (!user) return NOT_ALLOWED;

  const video = getVideo(Number(text(formData, "videoId")));
  if (!video || !getCourseForUser(user, video.courseId)) return NOT_ALLOWED; // not this teacher's course

  removeVideo(video.id);
  logActivity(user, "Video removed", `"${video.title}" (course ${video.courseId})`);
  refreshPages();
  return {};
}
