"use server";
// Admin: edit every detail of a student's profile (personal, parents, education).
import { isStudent } from "@/data/analysis";
import { NOT_ALLOWED, text, userWithRole } from "@/modules/shared/lib/actionHelpers";
import type { ActionState } from "@/modules/shared/lib/actionState";
import { saveProfile } from "@/modules/shared/students/saveProfile";

export async function adminSaveProfileAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await userWithRole("admin");
  if (!admin) return NOT_ALLOWED;
  const studentId = text(formData, "studentId");
  if (!isStudent(studentId)) return { error: "This student no longer exists." };
  return saveProfile(admin, studentId, formData, true);
}
