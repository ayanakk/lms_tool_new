"use server";
// Teacher: add, edit and delete test / exam marks of students in their OWN courses.
// Every action checks on the server: logged in as a teacher, the course is theirs, the student is enrolled, and the values are valid.
import { logActivity } from "@/data/activity";
import { getCourseForUser, listEnrolledCourseIds } from "@/data/courses";
import { isStudent } from "@/data/analysis";
import { addExamMark, deleteExamMark, examExists, getExamMark, updateExamMark } from "@/data/marks";
import { NOT_ALLOWED, refreshPages, text, userWithRole } from "@/modules/shared/lib/actionHelpers";
import type { ActionState } from "@/modules/shared/lib/actionState";
import { isRealDate, todayIST } from "@/modules/shared/lib/dates";
import { DECIMAL_PATTERN } from "@/modules/shared/students/validation";

// Reads and checks subject, exam name, marks, maximum and date. Returns an error text or the clean values.
function readExam(formData: FormData) {
  const subject = text(formData, "subject");
  const examName = text(formData, "examName");
  const marksText = text(formData, "marks");
  const maxText = text(formData, "maxMarks");
  const examDate = text(formData, "examDate");

  if (!subject || subject.length > 80) return { error: "Please enter a subject (up to 80 characters)." };
  if (!examName || examName.length > 80) return { error: "Please enter an exam name (up to 80 characters)." };
  if (!DECIMAL_PATTERN.test(maxText) || Number(maxText) < 1 || Number(maxText) > 1000) return { error: "Maximum marks must be a number from 1 to 1000 (up to 2 decimals)." };
  const maxMarks = Number(maxText);
  if (!DECIMAL_PATTERN.test(marksText) || Number(marksText) > maxMarks) return { error: `Marks must be a number from 0 to ${maxMarks} (up to 2 decimals).` };
  if (!isRealDate(examDate)) return { error: "Please choose the exam date." };
  if (examDate > todayIST()) return { error: "The exam date cannot be in the future." };
  if (examDate < "2000-01-01") return { error: "The exam date is too old." };
  return { subject, examName, marks: Number(marksText), maxMarks, examDate };
}

const DUPLICATE = { error: "This exam is already entered for this student and subject. Edit the existing entry instead." };

export async function addExamMarkAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const teacher = await userWithRole("teacher");
  if (!teacher) return NOT_ALLOWED;

  const courseId = Number(text(formData, "courseId"));
  const studentId = text(formData, "studentId");
  // The course must be this teacher's, and the student must be enrolled in it.
  if (!getCourseForUser(teacher, courseId) || !isStudent(studentId) || !listEnrolledCourseIds(studentId).includes(courseId)) return NOT_ALLOWED;

  const values = Object.fromEntries([...formData.entries()].map(([k, v]) => [k, String(v)])); // shown again after an error
  const exam = readExam(formData);
  if ("error" in exam) return { error: exam.error, values };
  if (examExists({ courseId, studentId, subject: exam.subject, examName: exam.examName })) return { ...DUPLICATE, values };

  try {
    addExamMark({ courseId, studentId, ...exam }, teacher.id);
  } catch {
    return { ...DUPLICATE, values }; // two clicks at the same moment: the database refuses the second one
  }
  logActivity(teacher, "Exam mark added", `Course ${courseId}: ${exam.subject} - ${exam.examName}`); // no student name
  refreshPages();
  return { success: "Exam mark added." };
}

export async function updateExamMarkAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const teacher = await userWithRole("teacher");
  if (!teacher) return NOT_ALLOWED;

  const existing = getExamMark(Number(text(formData, "examId")));
  if (!existing || !getCourseForUser(teacher, existing.courseId)) return NOT_ALLOWED; // not this teacher's course

  const exam = readExam(formData);
  if ("error" in exam) return exam;
  if (examExists({ courseId: existing.courseId, studentId: existing.studentId, subject: exam.subject, examName: exam.examName }, existing.id)) return DUPLICATE;

  try {
    updateExamMark(existing.id, exam);
  } catch {
    return DUPLICATE;
  }
  logActivity(teacher, "Exam mark edited", `Course ${existing.courseId}: ${exam.subject} - ${exam.examName}`);
  refreshPages();
  return { success: "Exam mark updated." };
}

export async function deleteExamMarkAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const teacher = await userWithRole("teacher");
  if (!teacher) return NOT_ALLOWED;

  const existing = getExamMark(Number(text(formData, "examId")));
  if (!existing || !getCourseForUser(teacher, existing.courseId)) return NOT_ALLOWED;

  deleteExamMark(existing.id);
  logActivity(teacher, "Exam mark deleted", `Course ${existing.courseId}: ${existing.subject} - ${existing.examName}`);
  refreshPages();
  return { success: "Exam mark deleted." };
}
