// The "Courses" part of Add user / Edit user, checked on the server (the form only helps the admin).
//   Teacher: each course keeps ONE teacher, so choosing a course replaces its current teacher (the admin must confirm).
//   Student: the courses are exactly the chosen ones; unticking a course removes the enrollment only (the admin must confirm).
import { assignTeacherToCourses, getCourseById, listEnrolledCourseIds, listTaughtCourseIds, setStudentCourses } from "@/data/courses";
import type { Role } from "@/data/users";

export type CoursePlan = { courseIds: number[]; added: number[]; confirmations: string[]; error?: string };

// userId is null while adding a new user. `suspended` blocks giving courses to a suspended user.
export function planCourses(role: Role | string, userId: string | null, userName: string, suspended: boolean, formData: FormData): CoursePlan {
  const none: CoursePlan = { courseIds: [], added: [], confirmations: [] };
  if (role !== "teacher" && role !== "student") return none;

  const courseIds = [...new Set(formData.getAll("courseId").map((v) => Number(v)))].filter((n) => Number.isInteger(n) && n > 0).slice(0, 200);
  const courses = courseIds.map((id) => getCourseById(id));
  if (courses.some((c) => !c)) return { ...none, error: "One of the chosen courses no longer exists. Please reload the page." };

  const current = userId ? (role === "teacher" ? listTaughtCourseIds(userId) : listEnrolledCourseIds(userId)) : [];
  const added = courseIds.filter((id) => !current.includes(id));
  const confirmations: string[] = [];

  if (suspended && added.length) {
    return { ...none, error: `A suspended ${role} cannot be given new courses. Untick "Suspended" first, or leave the new courses unticked.` };
  }

  if (role === "teacher") {
    const dropped = current.filter((id) => !courseIds.includes(id));
    if (dropped.length) {
      const titles = dropped.map((id) => `"${getCourseById(id)?.title}"`).join(", ");
      return { ...none, error: `${titles}: a course must always have a teacher, so it cannot be unticked here. Choose a new teacher on the course's Manage page instead.` };
    }
    for (const id of added) {
      const course = getCourseById(id)!;
      confirmations.push(`"${course.title}" is taught by ${course.teacherName}. ${course.teacherName} will be replaced by ${userName || "this teacher"}.`);
    }
  } else {
    for (const id of current.filter((c) => !courseIds.includes(c))) {
      confirmations.push(`Remove the student from "${getCourseById(id)?.title}". Their submissions and marks are kept.`);
    }
  }
  return { courseIds, added, confirmations };
}

// Called after the user exists and everything was checked.
export function applyCourses(role: Role | string, userId: string, plan: CoursePlan) {
  if (role === "teacher") assignTeacherToCourses(userId, plan.added);
  if (role === "student") setStudentCourses(userId, plan.courseIds);
}

// Short text for the activity log.
export const courseSummary = (plan: CoursePlan) => (plan.courseIds.length ? `${plan.courseIds.length} course(s)` : "no courses");
