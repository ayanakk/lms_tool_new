"use server";
// Server actions: this code only ever runs on the server.
import { redirect } from "next/navigation";
import { logActivity } from "@/data/activity";
import { findUserByEmail, findUserById, recordLogin, setUserPassword } from "@/data/users";
import type { ActionState } from "@/modules/shared/lib/actionState";
import { checkPassword, hashPassword, passwordMatches } from "@/modules/shared/lib/passwords";
import { createSession, dashboardPath, destroySession, getCurrentUser } from "@/modules/shared/lib/session";

export type LoginState = { error?: string; email?: string };

// Used when the email is unknown, so the response takes the same time either way.
const DUMMY_HASH = "$2b$10$oV/8MMn5Ow0vxufyrc/gzu79k1u2w6WgGXu043oGwV59BN2z9CXDm";

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Please enter your email and password.", email };
  }

  const user = findUserByEmail(email);
  const ok = await passwordMatches(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) {
    // Only text that looks like an email is written down (people sometimes type a password in this box).
    const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
    logActivity(null, "Login failed", looksLikeEmail ? `Email: ${email}` : "Unknown or invalid email");
    return { error: "Incorrect email or password.", email };
  }
  // Said only after the password is right, so nobody can use it to find out which emails exist.
  if (user.status === "suspended") {
    logActivity(user, "Login refused", "Account is suspended");
    return { error: "This account is suspended. Please contact your administrator.", email };
  }

  await createSession(user.id);
  recordLogin(user.id);
  logActivity(user, "Logged in");
  redirect(user.forcePasswordChange ? "/change-password" : dashboardPath(user.role));
}

// For a user whom the admin forced to choose a new password.
export async function changePassword(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await getCurrentUser(); // not requireUser(): this is the one place a forced user is allowed
  if (!session) return { error: "Please log in again." };
  const user = findUserById(session.id);
  if (!user) return { error: "Please log in again." };

  const current = String(formData.get("currentPassword") ?? "");
  const next = String(formData.get("newPassword") ?? "");
  const confirm = String(formData.get("confirmPassword") ?? "");

  if (!(await passwordMatches(current, user.passwordHash))) return { error: "Your current password is not correct." };
  const problem = checkPassword(next);
  if (problem) return { error: problem };
  if (next !== confirm) return { error: "The new password and the confirmation do not match." };
  if (next === current) return { error: "Please choose a password that is different from the current one." };

  setUserPassword(user.id, await hashPassword(next), false);
  logActivity(user, "Changed own password");
  // A forced change goes on to the dashboard. A voluntary one stays on its page and says it worked.
  redirect(session.forcePasswordChange ? dashboardPath(user.role) : "/account/password?changed=1");
}

export async function logout() {
  const user = await getCurrentUser();
  if (user) logActivity(user, "Logged out");
  await destroySession();
  redirect("/");
}
