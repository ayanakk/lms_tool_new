"use server";
// Student-only server action: submit (or replace) a PDF.
// It checks on the server that the user is a student enrolled in the assignment's course.
import { logActivity } from "@/data/activity";
import { getLessonCourseId, setLessonComplete } from "@/data/progress";
import { getAssignment, getSubmission, saveSubmission } from "@/data/assignments";
import { getCourseForUser } from "@/data/courses";
import { deleteStoredPdf, readPdf, storePdf } from "@/data/files";
import { NOT_ALLOWED, refreshPages, text, userWithRole } from "@/modules/shared/lib/actionHelpers";
import type { ActionState } from "@/modules/shared/lib/actionState";

// ---------- Student: submit (or replace) a PDF ----------
export async function submitAssignment(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await userWithRole("student");
  if (!user) return NOT_ALLOWED;

  const assignment = getAssignment(Number(text(formData, "assignmentId")));
  if (!assignment || !getCourseForUser(user, assignment.courseId)) return NOT_ALLOWED; // must be enrolled

  const existing = getSubmission(assignment.id, user.id);
  if (existing && existing.marks !== null) return { error: "This work has already been graded, so it cannot be replaced." };

  const pdf = await readPdf(formData.get("file"));
  if ("error" in pdf) return { error: pdf.error };

  const now = new Date();
  const isLate = now.toISOString() > assignment.dueAt;
  const storedName = await storePdf(pdf.bytes);
  const oldFile = saveSubmission(assignment.id, user.id, pdf.fileName, storedName, now.toISOString(), isLate);
  if (oldFile) await deleteStoredPdf(oldFile); // the replaced file is removed
  logActivity(user, isLate ? "Work submitted (late)" : "Work submitted", `"${assignment.title}" (course ${assignment.courseId})`);

  refreshPages();
  return { success: isLate ? "Submitted. It is marked as a late submission." : "Submitted." };
}

// ---------- Student: mark a lesson complete (or undo it) ----------
export async function setLessonCompleteAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await userWithRole("student");
  if (!user) return NOT_ALLOWED;

  const lessonId = Number(text(formData, "lessonId"));
  const courseId = getLessonCourseId(lessonId);
  if (!courseId || !getCourseForUser(user, courseId)) return NOT_ALLOWED; // must be enrolled in a visible course

  setLessonComplete(user.id, lessonId, text(formData, "complete") === "yes");
  refreshPages();
  return {};
}
