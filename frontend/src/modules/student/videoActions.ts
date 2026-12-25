"use server";
// Student-only server action: save the watch figures of one video.
// The browser only reports what it saw. The server decides what is believable:
// it checks login, role and enrolment, and rejects values that could not have happened in the time that passed.
import { getCourseForUser } from "@/data/courses";
import { getVideo, getVideoProgress, recordVideoProgress } from "@/data/videos";
import { userWithRole } from "@/modules/shared/lib/actionHelpers";

export type VideoSave = {
  videoId: number;
  duration: number; // whole seconds of the video, as reported by the player
  seconds: number[]; // seconds (0 = first second) played since the last save
  watch: number; // seconds spent playing since the last save
  play: boolean; // true if a new play started since the last save
};
export type VideoSaveResult = { ok: true } | { error: string };

const MAX_DURATION = 12 * 60 * 60; // 12 hours
const MAX_SPEED = 2; // YouTube plays at up to 2x
const SLACK = 5; // seconds of timer difference allowed between the browser and the server

const isWhole = (n: unknown): n is number => typeof n === "number" && Number.isInteger(n);

export async function saveVideoProgress(input: VideoSave): Promise<VideoSaveResult> {
  const user = await userWithRole("student");
  if (!user) return { error: "You are not allowed to do this." };

  const video = isWhole(input?.videoId) ? getVideo(input.videoId) : undefined;
  if (!video || !getCourseForUser(user, video.courseId)) return { error: "You are not allowed to do this." }; // must be enrolled

  // Impossible values are rejected, not trimmed.
  const { duration, seconds, watch, play } = input;
  if (!isWhole(duration) || duration < 1 || duration > MAX_DURATION) return { error: "Invalid video length." };
  if (!isWhole(watch) || watch < 0 || watch > 120) return { error: "Invalid watch time." };
  if (typeof play !== "boolean") return { error: "Invalid request." };
  if (!Array.isArray(seconds) || seconds.length > watch * MAX_SPEED + 3) return { error: "Too many seconds for the watch time." };

  const before = getVideoProgress(user.id, video.id);
  if (before && Math.abs(before.durationSeconds - duration) > 1) return { error: "The video length does not match the earlier records." };
  const length = before?.durationSeconds ?? duration; // the length saved the first time is the one that counts

  const unique = new Set<number>();
  for (const s of seconds) {
    if (!isWhole(s) || s < 0 || s >= length) return { error: "Invalid position in the video." };
    unique.add(s);
  }

  // You cannot watch for longer than the time that passed since the last save.
  const now = new Date();
  const passed = before ? (now.getTime() - new Date(before.lastSavedAt).getTime()) / 1000 : 30;
  if (watch > passed + SLACK) return { error: "More watch time than the time that has passed." };

  if (watch === 0 && unique.size === 0 && !play) return { ok: true }; // nothing to save
  recordVideoProgress(user.id, video.id, length, [...unique], watch, play, now.toISOString());
  return { ok: true };
}
