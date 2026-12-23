// Small helpers used by the teacher and student server actions.
import "server-only";
import { revalidatePath } from "next/cache";
import type { Role, User } from "@/data/users";
import type { ActionState } from "./actionState";
import { getCurrentUser } from "./session";

export const NOT_ALLOWED: ActionState = { error: "You are not allowed to do this." };

// Returns the logged-in user only if they have the required role.
export async function userWithRole(role: Role): Promise<User | null> {
  const user = await getCurrentUser();
  if (user?.forcePasswordChange) return null; // must change the password before doing anything else
  return user && user.role === role ? user : null;
}

export const text = (formData: FormData, name: string) => String(formData.get(name) ?? "").trim();

export function refreshPages() {
  revalidatePath("/", "layout"); // makes every page load fresh data after a change
}
