// Saves one profile section. Called by the admin action and by the student action, AFTER they have checked the role.
// `canEditAll`: admin (every field). false = a student: only photo, phone and address.
import "server-only";
import { logActivity } from "@/data/activity";
import { deleteStoredPhoto, readPhoto, storePhoto } from "@/data/files";
import { saveProfileSection, setPhoto } from "@/data/profiles";
import { setUserPhone, type User } from "@/data/users";
import { NOT_ALLOWED, refreshPages } from "@/modules/shared/lib/actionHelpers";
import type { ActionState } from "@/modules/shared/lib/actionState";
import type { Section } from "./fields";
import { readSection } from "./validation";

export async function saveProfile(actor: User, studentId: string, formData: FormData, canEditAll: boolean): Promise<ActionState> {
  const section = String(formData.get("section") ?? "");
  if (section !== "personal" && section !== "parents" && section !== "education") return NOT_ALLOWED;
  if (!canEditAll && section !== "personal") return NOT_ALLOWED; // a student never changes parents or education

  // Typed values, shown again if something is wrong (so nobody has to type everything twice).
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) if (typeof value === "string" && !key.startsWith("$")) values[key] = value;

  const checked = readSection(formData, section as Section, canEditAll);
  if ("error" in checked) return { error: checked.error, values };

  // The photo is checked before anything is saved.
  let photo: { bytes: Buffer; ext: "jpg" | "png" } | null = null;
  const file = formData.get("photo");
  if (section === "personal" && file instanceof File && file.size > 0) {
    const result = await readPhoto(file);
    if ("error" in result) return { error: result.error, values };
    photo = result;
  }

  saveProfileSection(studentId, checked.change);
  if (checked.phone !== undefined) setUserPhone(studentId, checked.phone);
  if (photo) {
    const old = setPhoto(studentId, await storePhoto(photo.bytes, photo.ext));
    if (old) await deleteStoredPhoto(old);
  }

  logActivity(actor, "Student profile updated", `${section} section${photo ? " and photo" : ""}`); // never the details themselves, never the student's name
  refreshPages();
  return { success: "Saved." };
}
