"use server";
// Student: change only my own photo, phone and address. The student is always the logged-in user, never an id from the form.
import { NOT_ALLOWED, userWithRole } from "@/modules/shared/lib/actionHelpers";
import type { ActionState } from "@/modules/shared/lib/actionState";
import { saveProfile } from "@/modules/shared/students/saveProfile";

export async function studentSaveProfileAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const student = await userWithRole("student");
  if (!student) return NOT_ALLOWED;
  return saveProfile(student, student.id, formData, false);
}
