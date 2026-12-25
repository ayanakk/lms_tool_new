"use server";
// Server actions to add, edit and remove sections and lessons. Allowed for the course's own teacher and for admins.
// Every action checks login, role and course access on the server.
import { logActivity } from "@/data/activity";
import {
  addLesson,
  addSection,
  deleteLesson,
  deleteSection,
  getLessonInfo,
  getSectionCourseId,
  hasHiddenVideos,
  renameSection,
  sectionContents,
  updateLesson,
} from "@/data/content";
import { getCourseForUser } from "@/data/courses";
import { NOT_ALLOWED, refreshPages, text } from "@/modules/shared/lib/actionHelpers";
import type { ActionState } from "@/modules/shared/lib/actionState";
import { getCurrentUser } from "@/modules/shared/lib/session";

// Teacher or admin, and the course must be one this user may see (a teacher: only their own courses).
async function editorOfCourse(courseId: number | undefined) {
  const user = await getCurrentUser();
  if (!user || user.forcePasswordChange || user.role === "student") return null;
  if (!courseId || !getCourseForUser(user, courseId)) return null;
  return user;
}

const titleError = (title: string) => (!title || title.length > 120 ? "Please enter a title (up to 120 characters)." : null);
const descriptionError = (d: string) => (d.length > 500 ? "The description is too long (up to 500 characters)." : null);

export async function addSectionAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const courseId = Number(text(formData, "courseId"));
  const user = await editorOfCourse(courseId);
  if (!user) return NOT_ALLOWED;
  const title = text(formData, "title");
  const error = titleError(title);
  if (error) return { error };
  addSection(courseId, title);
  logActivity(user, "Section added", `"${title}" (course ${courseId})`);
  refreshPages();
  return { success: "Section added." };
}

export async function updateSectionAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const sectionId = Number(text(formData, "sectionId"));
  const courseId = getSectionCourseId(sectionId);
  const user = await editorOfCourse(courseId);
  if (!user) return NOT_ALLOWED;
  const title = text(formData, "title");
  const error = titleError(title);
  if (error) return { error };
  renameSection(sectionId, title);
  logActivity(user, "Section edited", `"${title}" (course ${courseId})`);
  refreshPages();
  return { success: "Section saved." };
}

export async function removeSectionAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const sectionId = Number(text(formData, "sectionId"));
  const courseId = getSectionCourseId(sectionId);
  const user = await editorOfCourse(courseId);
  if (!user) return NOT_ALLOWED;
  // Nothing that was uploaded or created is lost: the section must be empty first.
  const c = sectionContents(sectionId);
  const left = [
    c.lessons && `${c.lessons} lesson(s)`,
    c.notes && `${c.notes} note(s)`,
    c.videos && `${c.videos} video(s)`,
    c.assignments && `${c.assignments} assignment(s)`,
  ].filter(Boolean);
  if (left.length > 0) return { error: `This section still has ${left.join(", ")}. Remove or move them first.` };
  if (hasHiddenVideos(sectionId)) return { error: "This section had videos that students already watched, so it cannot be removed (their watch records are kept)." };
  deleteSection(sectionId);
  logActivity(user, "Section removed", `Section ${sectionId} (course ${courseId})`);
  refreshPages();
  return {};
}

export async function addLessonAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const sectionId = Number(text(formData, "sectionId"));
  const courseId = getSectionCourseId(sectionId);
  const user = await editorOfCourse(courseId);
  if (!user) return NOT_ALLOWED;
  const title = text(formData, "title");
  const description = text(formData, "description");
  const error = titleError(title) ?? descriptionError(description);
  if (error) return { error };
  addLesson(sectionId, title, description);
  logActivity(user, "Lesson added", `"${title}" (course ${courseId})`);
  refreshPages();
  return { success: "Lesson added." };
}

export async function updateLessonAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const lessonId = Number(text(formData, "lessonId"));
  const user = await editorOfCourse(getLessonInfo(lessonId)?.courseId);
  if (!user) return NOT_ALLOWED;
  const title = text(formData, "title");
  const description = text(formData, "description");
  const error = titleError(title) ?? descriptionError(description);
  if (error) return { error };
  updateLesson(lessonId, title, description);
  logActivity(user, "Lesson edited", `"${title}" (lesson ${lessonId})`);
  refreshPages();
  return { success: "Lesson saved." };
}

export async function removeLessonAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const lessonId = Number(text(formData, "lessonId"));
  const info = getLessonInfo(lessonId);
  const user = await editorOfCourse(info?.courseId);
  if (!user) return NOT_ALLOWED;
  deleteLesson(lessonId); // also removes the students' "completed" marks for this lesson
  logActivity(user, "Lesson removed", `Lesson ${lessonId} (course ${info?.courseId})`);
  refreshPages();
  return {};
}
