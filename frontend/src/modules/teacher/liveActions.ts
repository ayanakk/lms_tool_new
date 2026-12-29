"use server";
// Teacher-only server actions for live classes: add, edit and remove a class in one of their own courses.
import { logActivity } from "@/data/activity";
import { getCourseForUser } from "@/data/courses";
import { addLiveClass, getLiveClass, removeLiveClass, updateLiveClass } from "@/data/liveClasses";
import { NOT_ALLOWED, refreshPages, text, userWithRole } from "@/modules/shared/lib/actionHelpers";
import type { ActionState } from "@/modules/shared/lib/actionState";
import { isRealDate, istInputToUtc } from "@/modules/shared/lib/dates";

// Only https links to a Zoom or Google Meet meeting.
function meetingLink(value: string): string | null {
  if (value.length > 500 || !URL.canParse(value)) return null;
  const url = new URL(value);
  const host = url.hostname;
  const known = host === "meet.google.com" || host === "zoom.us" || host.endsWith(".zoom.us");
  return url.protocol === "https:" && known && !url.username && !url.password && url.pathname !== "/" ? url.href : null;
}

// Reads and checks the form. The date and time are typed as India time.
type ReadResult =
  | { error: ActionState; fields?: undefined }
  | { error?: undefined; fields: { title: string; startsAt: string; minutes: number; link: string } };

function readClass(formData: FormData): ReadResult {
  const values = Object.fromEntries(["title", "date", "time", "minutes", "link"].map((n) => [n, text(formData, n)]));
  const fail = (error: string): ReadResult => ({ error: { error, values } });

  const title = values.title;
  if (!title || title.length > 120) return fail("Please enter a title (up to 120 characters).");
  const startsAt = isRealDate(values.date) ? istInputToUtc(`${values.date}T${values.time}`) : null;
  if (!startsAt) return fail("Please choose a date and time.");
  const minutes = Number(values.minutes);
  if (!Number.isInteger(minutes) || minutes < 10 || minutes > 480) return fail("Length must be a whole number of minutes from 10 to 480.");
  if (Date.parse(startsAt) + minutes * 60_000 <= Date.now()) return fail("This class would already be over. Please choose a later date or time.");
  const link = meetingLink(values.link);
  if (!link) return fail("Please paste a Zoom or Google Meet link that starts with https://");
  return { fields: { title, startsAt, minutes, link } };
}

export async function addClassAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await userWithRole("teacher");
  if (!user) return NOT_ALLOWED;
  const courseId = Number(text(formData, "courseId"));
  if (!getCourseForUser(user, courseId)) return NOT_ALLOWED; // not this teacher's course

  const input = readClass(formData);
  if (!input.fields) return input.error;

  addLiveClass(courseId, input.fields, user.id);
  logActivity(user, "Live class added", `"${input.fields.title}" (course ${courseId})`);
  refreshPages();
  return { success: "Class added." };
}

export async function updateClassAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await userWithRole("teacher");
  if (!user) return NOT_ALLOWED;
  const liveClass = getLiveClass(Number(text(formData, "classId")));
  if (!liveClass || !getCourseForUser(user, liveClass.courseId)) return NOT_ALLOWED;

  const input = readClass(formData);
  if (!input.fields) return input.error;

  updateLiveClass(liveClass.id, input.fields);
  logActivity(user, "Live class changed", `"${input.fields.title}" (course ${liveClass.courseId})`);
  refreshPages();
  return { success: "Class saved." };
}

export async function removeClassAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await userWithRole("teacher");
  if (!user) return NOT_ALLOWED;
  const liveClass = getLiveClass(Number(text(formData, "classId")));
  if (!liveClass || !getCourseForUser(user, liveClass.courseId)) return NOT_ALLOWED;

  removeLiveClass(liveClass.id);
  logActivity(user, "Live class removed", `"${liveClass.title}" (course ${liveClass.courseId})`);
  refreshPages();
  return {};
}
