"use server";
// Admin-only server actions for Site Administration > Users.
// Each one first checks on the server that the logged-in user is an admin.
import { redirect } from "next/navigation";
import { logActivity } from "@/data/activity";
import { findUserById, createUser, isEmailTaken, setUserPassword, setUserStatus, updateUserDetails } from "@/data/users";
import { NOT_ALLOWED, refreshPages, text, userWithRole } from "@/modules/shared/lib/actionHelpers";
import type { ActionState } from "@/modules/shared/lib/actionState";
import { checkPassword, hashPassword } from "@/modules/shared/lib/passwords";
import { checkUserFields } from "./validation";
import { applyCourses, courseSummary, planCourses } from "./userCourses";

const LIST_URL = "/admin/site-administration/users";

function readFields(formData: FormData) {
  return {
    firstName: text(formData, "firstName"),
    lastName: text(formData, "lastName"),
    email: text(formData, "email").toLowerCase(),
    phone: text(formData, "phone"),
  };
}

// ---------- Add user ----------
export async function createUserAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await userWithRole("admin");
  if (!admin) return NOT_ALLOWED;

  const fields = readFields(formData);
  const role = text(formData, "role");
  const password = String(formData.get("password") ?? ""); // not trimmed: spaces may be part of a password
  // Shown again if something is wrong, so the admin does not have to type everything twice (never the password).
  const values = {
    ...fields,
    role,
    suspended: formData.get("suspended") === "on" ? "on" : "",
    forcePasswordChange: formData.get("forcePasswordChange") === "on" ? "on" : "",
  };

  const problem =
    checkUserFields(fields) ??
    (role === "teacher" || role === "student" ? null : "Please choose a role: Teacher or Student.") ??
    checkPassword(password);
  if (problem) return { error: problem, values };

  // Courses chosen for the new user (a teacher replaces the current teachers, so that needs a confirmation).
  const plan = planCourses(role, null, `${fields.firstName} ${fields.lastName}`, formData.get("suspended") === "on", formData);
  if (plan.error) return { error: plan.error, values };
  if (plan.confirmations.length && text(formData, "confirmed") !== "yes") return { error: "Please confirm the changes shown first.", values };

  const passwordHash = await hashPassword(password);
  // The check and the insert follow each other with no waiting in between, so two admins cannot both take one email.
  if (isEmailTaken(fields.email)) return { error: "A user with this email address already exists.", values };
  const newId = createUser({
    ...fields,
    phone: fields.phone || null,
    role: role as "teacher" | "student",
    passwordHash,
    suspended: formData.get("suspended") === "on",
    forcePasswordChange: formData.get("forcePasswordChange") === "on",
  });

  applyCourses(role, newId, plan);
  logActivity(admin, "User created", `${fields.firstName} ${fields.lastName} (${role}), ${courseSummary(plan)}`);
  refreshPages();
  redirect(`${LIST_URL}?notice=created`);
}

// ---------- Edit user details ----------
export async function updateUserAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await userWithRole("admin");
  if (!admin) return NOT_ALLOWED;

  const user = findUserById(text(formData, "id"));
  if (!user) return { error: "This user no longer exists." };

  const fields = readFields(formData);
  const problem = checkUserFields(fields);
  if (problem) return { error: problem, values: fields };
  if (isEmailTaken(fields.email, user.id)) return { error: "A user with this email address already exists.", values: fields };

  // Courses (teacher: courses taught, student: courses enrolled). Everything is checked before anything is saved.
  const plan = planCourses(user.role, user.id, `${fields.firstName} ${fields.lastName}`, user.status === "suspended", formData);
  if (plan.error) return { error: plan.error, values: fields };
  if (plan.confirmations.length && text(formData, "confirmed") !== "yes") return { error: "Please confirm the changes shown first.", values: fields };

  updateUserDetails(user.id, { ...fields, phone: fields.phone || null });
  applyCourses(user.role, user.id, plan);
  logActivity(admin, "User details changed", `${fields.firstName} ${fields.lastName}${user.role === "admin" ? "" : `, ${courseSummary(plan)}`}`);
  refreshPages();
  return { success: "Changes saved." };
}

// ---------- Reset password ----------
export async function resetPasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await userWithRole("admin");
  if (!admin) return NOT_ALLOWED;

  const user = findUserById(text(formData, "id"));
  if (!user) return { error: "This user no longer exists." };

  const password = String(formData.get("password") ?? "");
  const problem = checkPassword(password);
  if (problem) return { error: problem };

  setUserPassword(user.id, await hashPassword(password), formData.get("forcePasswordChange") === "on");
  logActivity(admin, "Password reset for a user", user.name); // the new password is never written down
  refreshPages();
  return { success: "Password reset." };
}

// ---------- Suspend / reactivate ----------
export async function setStatusAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await userWithRole("admin");
  if (!admin) return NOT_ALLOWED;

  const user = findUserById(text(formData, "id"));
  if (!user) return { error: "This user no longer exists." };

  const status = text(formData, "status");
  if (status !== "suspended" && status !== "active") return { error: "Unknown status." };
  if (status === "suspended" && user.id === admin.id) return { error: "You cannot suspend your own account." };

  setUserStatus(user.id, status);
  logActivity(admin, status === "suspended" ? "User suspended" : "User reactivated", user.name);
  refreshPages();
  return { success: status === "suspended" ? "User suspended. They are logged out and cannot log in." : "User reactivated." };
}
