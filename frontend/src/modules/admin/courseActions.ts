"use server";
// Admin-only server actions for courses: add / edit, assign teacher, enrol and remove students.
// Each one first checks on the server that the logged-in user is an admin.
import { redirect } from "next/navigation";
import { logActivity } from "@/data/activity";
import {
  createCourse,
  enrolStudents,
  getCourseById,
  isActiveTeacher,
  removeStudents,
  setCourseTeacher,
  updateCourse,
  type CourseStatus,
} from "@/data/courses";
import { NOT_ALLOWED, refreshPages, text, userWithRole } from "@/modules/shared/lib/actionHelpers";
import type { ActionState } from "@/modules/shared/lib/actionState";

const COURSES_URL = "/admin/site-administration/courses";

function readCourseFields(formData: FormData) {
  return {
    title: text(formData, "title"),
    category: text(formData, "category"),
    description: text(formData, "description"),
    status: text(formData, "status"),
  };
}

function checkCourseFields(f: ReturnType<typeof readCourseFields>): string | null {
  if (!f.title || f.title.length > 100) return "Please enter a title (up to 100 characters).";
  if (!f.category || f.category.length > 50) return "Please enter a category (up to 50 characters).";
  if (!f.description || f.description.length > 1000) return "Please enter a description (up to 1000 characters).";
  if (f.status !== "active" && f.status !== "hidden") return "Please choose Active or Hidden.";
  return null;
}

// ---------- Add course ----------
export async function createCourseAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await userWithRole("admin");
  if (!admin) return NOT_ALLOWED;

  const fields = readCourseFields(formData);
  const teacherId = text(formData, "teacherId");
  const values = { ...fields, teacherId };
  const problem = checkCourseFields(fields) ?? (isActiveTeacher(teacherId) ? null : "Please choose a teacher.");
  if (problem) return { error: problem, values };

  const id = createCourse({ ...fields, status: fields.status as CourseStatus }, teacherId);
  logActivity(admin, "Course created", fields.title);
  refreshPages();
  redirect(`${COURSES_URL}/${id}?notice=created`);
}

// ---------- Edit course details ----------
export async function updateCourseAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await userWithRole("admin");
  if (!admin) return NOT_ALLOWED;

  const course = getCourseById(Number(text(formData, "courseId")));
  if (!course) return { error: "This course no longer exists." };

  const fields = readCourseFields(formData);
  const problem = checkCourseFields(fields);
  if (problem) return { error: problem, values: fields };

  updateCourse(course.id, { ...fields, status: fields.status as CourseStatus });
  logActivity(admin, "Course changed", `${fields.title} (${fields.status})`);
  refreshPages();
  return { success: "Course saved." };
}

// ---------- Assign or change the teacher ----------
export async function assignTeacherAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await userWithRole("admin");
  if (!admin) return NOT_ALLOWED;

  const course = getCourseById(Number(text(formData, "courseId")));
  if (!course) return { error: "This course no longer exists." };
  const teacherId = text(formData, "teacherId");
  if (!isActiveTeacher(teacherId)) return { error: "Please choose an active teacher." };

  setCourseTeacher(course.id, teacherId);
  logActivity(admin, "Course teacher changed", course.title);
  refreshPages();
  return { success: "Teacher updated." };
}

// ---------- Enrol / remove students (many at once) ----------
// The student ids come from checkboxes. Duplicates are dropped and the list is capped.
function studentIds(formData: FormData): string[] {
  return [...new Set(formData.getAll("studentId").map(String))].slice(0, 500);
}

export async function enrolStudentsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await userWithRole("admin");
  if (!admin) return NOT_ALLOWED;

  const course = getCourseById(Number(text(formData, "courseId")));
  if (!course) return { error: "This course no longer exists." };
  const ids = studentIds(formData);
  if (ids.length === 0) return { error: "Tick at least one student first." };

  const added = enrolStudents(course.id, ids);
  logActivity(admin, "Students enrolled", `${added} in "${course.title}"`);
  refreshPages();
  return { success: `${added} student${added === 1 ? "" : "s"} enrolled.` };
}

export async function removeStudentsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await userWithRole("admin");
  if (!admin) return NOT_ALLOWED;

  const course = getCourseById(Number(text(formData, "courseId")));
  if (!course) return { error: "This course no longer exists." };
  const ids = studentIds(formData);
  if (ids.length === 0) return { error: "Tick at least one student first." };

  const removed = removeStudents(course.id, ids); // submissions and grades are kept
  logActivity(admin, "Students removed from course", `${removed} from "${course.title}"`);
  refreshPages();
  return { success: `${removed} student${removed === 1 ? "" : "s"} removed. Their submissions and grades are kept.` };
}
