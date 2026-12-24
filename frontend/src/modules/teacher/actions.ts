"use server";
// Teacher-only server actions: upload notes, create assignments, give marks.
// Every action checks on the server: who is logged in, their role, and their access to the course.
import { logActivity } from "@/data/activity";
import { createAssignment, getSubmissionById, gradeSubmission } from "@/data/assignments";
import { getCourseContent, getCourseForUser } from "@/data/courses";
import { readPdf, storePdf } from "@/data/files";
import { addMaterial, getSectionCourseId } from "@/data/materials";
import { istInputToUtc } from "@/modules/shared/lib/dates";
import { NOT_ALLOWED, refreshPages, text, userWithRole } from "@/modules/shared/lib/actionHelpers";
import type { ActionState } from "@/modules/shared/lib/actionState";

// ---------- Teacher: upload a PDF to a section of their own course ----------
export async function uploadMaterial(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await userWithRole("teacher");
  if (!user) return NOT_ALLOWED;

  const sectionId = Number(text(formData, "sectionId"));
  const courseId = getSectionCourseId(sectionId);
  if (!courseId || !getCourseForUser(user, courseId)) return NOT_ALLOWED; // not this teacher's course

  const title = text(formData, "title");
  if (!title || title.length > 120) return { error: "Please enter a title (up to 120 characters)." };

  const pdf = await readPdf(formData.get("file"));
  if ("error" in pdf) return { error: pdf.error };

  addMaterial(sectionId, title, pdf.fileName, await storePdf(pdf.bytes));
  logActivity(user, "Notes uploaded", `"${title}" (course ${courseId})`);
  refreshPages();
  return { success: "Material uploaded." };
}

// ---------- Teacher: create an assignment ----------
export async function createAssignmentAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await userWithRole("teacher");
  if (!user) return NOT_ALLOWED;

  const courseId = Number(text(formData, "courseId"));
  if (!getCourseForUser(user, courseId)) return NOT_ALLOWED;

  const title = text(formData, "title");
  const instructions = text(formData, "instructions");
  const maxMarks = Number(text(formData, "maxMarks"));
  const dueAt = istInputToUtc(text(formData, "dueAt")); // typed as India time

  if (!title || title.length > 120) return { error: "Please enter a title (up to 120 characters)." };
  if (!instructions || instructions.length > 5000) return { error: "Please enter instructions (up to 5000 characters)." };
  if (!dueAt) return { error: "Please choose a due date and time." };
  if (!Number.isInteger(maxMarks) || maxMarks < 1 || maxMarks > 1000) return { error: "Maximum marks must be a whole number from 1 to 1000." };

  const sectionText = text(formData, "sectionId");
  const sectionId = sectionText ? Number(sectionText) : null;
  if (sectionId !== null && !getCourseContent(courseId).some((s) => s.id === sectionId)) return { error: "Please choose a section of this course." };

  createAssignment(courseId, sectionId, title, instructions, dueAt, maxMarks);
  logActivity(user, "Assignment created", `"${title}" (course ${courseId})`);
  refreshPages();
  return { success: "Assignment created." };
}

// ---------- Teacher: give marks and feedback ----------
export async function gradeSubmissionAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await userWithRole("teacher");
  if (!user) return NOT_ALLOWED;

  const submission = getSubmissionById(Number(text(formData, "submissionId")));
  if (!submission || !getCourseForUser(user, submission.courseId)) return NOT_ALLOWED; // not this teacher's course

  const marksText = text(formData, "marks");
  const marks = Number(marksText);
  const feedback = text(formData, "feedback");
  if (marksText === "" || !Number.isFinite(marks) || marks < 0 || marks > submission.maxMarks) {
    return { error: `Marks must be a number from 0 to ${submission.maxMarks}.` };
  }
  if (Math.round(marks * 100) !== marks * 100) return { error: "Marks can have at most 2 decimal places." };
  if (feedback.length > 2000) return { error: "Feedback is too long (up to 2000 characters)." };

  gradeSubmission(submission.id, marks, feedback);
  logActivity(user, "Work graded", `Submission ${submission.id}: ${marks} / ${submission.maxMarks}`);
  refreshPages();
  return { success: "Marks saved." };
}
