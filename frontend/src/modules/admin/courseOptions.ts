import { getCoursesForUser } from "@/data/courses";
import type { User } from "@/data/users";
import type { CourseOption } from "./CoursePicker";

// Every course (also Hidden ones) as plain data for the course tick boxes. Only an admin passes in here.
export function courseOptions(admin: User): CourseOption[] {
  return getCoursesForUser(admin).map((c) => ({ id: c.id, title: c.title, category: c.category, status: c.status, teacherId: c.teacherId, teacherName: c.teacherName }));
}
