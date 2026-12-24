"use server";
// Admin-only: save the site settings.
import { logActivity } from "@/data/activity";
import { saveSettings } from "@/data/settings";
import { NOT_ALLOWED, refreshPages, text, userWithRole } from "@/modules/shared/lib/actionHelpers";
import type { ActionState } from "@/modules/shared/lib/actionState";

export async function saveSettingsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await userWithRole("admin");
  if (!admin) return NOT_ALLOWED;

  const instituteName = text(formData, "instituteName");
  const contactEmail = text(formData, "contactEmail").toLowerCase();
  const passingText = text(formData, "passingPercentage");
  const passingPercentage = Number(passingText);
  const values = { instituteName, contactEmail, passingPercentage: passingText };

  if (!instituteName || instituteName.length > 100) return { error: "Please enter the institute name (up to 100 characters).", values };
  if (contactEmail && (contactEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail))) return { error: "Please enter a valid contact email, or leave it empty.", values };
  if (passingText === "" || !Number.isInteger(passingPercentage) || passingPercentage < 1 || passingPercentage > 100) {
    return { error: "The passing percentage must be a whole number from 1 to 100.", values };
  }

  saveSettings({ instituteName, contactEmail, passingPercentage });
  logActivity(admin, "Settings saved", `Institute "${instituteName}", pass mark ${passingPercentage}%`);
  refreshPages();
  return { success: "Settings saved." };
}
