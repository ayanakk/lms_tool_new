// Password rules and hashing. Used by the admin (add user, reset password) and by "change password".
import "server-only";
import bcrypt from "bcryptjs";

export const PASSWORD_RULES = "At least 8 characters, with a digit, a lowercase letter, an uppercase letter and a special character.";

// Returns a message if the password is not allowed, or null if it is fine.
export function checkPassword(password: string): string | null {
  if (password.length < 8) return "The password must be at least 8 characters long.";
  if (password.length > 72) return "The password must be at most 72 characters long."; // bcrypt only uses the first 72
  if (!/[0-9]/.test(password)) return "The password must contain a digit.";
  if (!/[a-z]/.test(password)) return "The password must contain a lowercase letter.";
  if (!/[A-Z]/.test(password)) return "The password must contain an uppercase letter.";
  if (!/[^A-Za-z0-9\s]/.test(password)) return "The password must contain a special character, for example ! @ # $ %.";
  return null;
}

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export function passwordMatches(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
