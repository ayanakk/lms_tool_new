import { PHONE_PATTERN } from "@/modules/shared/students/validation";

// Checks for the "add user" and "edit user" forms. Returns a message, or null when everything is fine.
export type UserFields = { firstName: string; lastName: string; email: string; phone: string };

export function checkUserFields(f: UserFields): string | null {
  if (!f.firstName || f.firstName.length > 50) return "Please enter a first name (up to 50 characters).";
  if (!f.lastName || f.lastName.length > 50) return "Please enter a last name (up to 50 characters).";
  if (f.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) return "Please enter a valid email address.";
  if (f.phone && !PHONE_PATTERN.test(f.phone)) return "Please enter a valid phone number, or leave it empty.";
  return null;
}
