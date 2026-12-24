// Who may open a student's profile, photo and marks. Checked on the server for every page and the photo download.
//   admin: everything          student: only themselves (everything)
//   teacher: only students enrolled in one of their own courses, and only the "limited" part (photo, name, education, marks of their courses)
import "server-only";
import type { User } from "@/data/users";
import { courseIdsFor } from "@/modules/shared/analysis/access";

export type StudentAccess = { level: "full" | "limited"; courseIds: number[] };

// null = not allowed (or no such student). courseIds = the courses whose marks this viewer may see.
export function studentAccess(viewer: User, studentId: string): StudentAccess | null {
  const courseIds = courseIdsFor(viewer, studentId, { courseId: 0, batchId: 0, from: "", to: "" });
  if (!courseIds) return null;
  return { level: viewer.role === "teacher" ? "limited" : "full", courseIds };
}
