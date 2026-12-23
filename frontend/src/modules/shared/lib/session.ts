// Signed session cookie. The cookie holds "payload.signature".
// The signature (HMAC with SESSION_SECRET) means nobody can edit the cookie without us noticing.
import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { findUserById, type Role, type User } from "@/data/users";

const COOKIE_NAME = "lms_session";
const MAX_AGE_SECONDS = 60 * 60 * 8; // 8 hours

function sign(payload: string): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is missing. See README.");
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export async function createSession(userId: string) {
  const payload = Buffer.from(
    JSON.stringify({ userId, exp: Date.now() + MAX_AGE_SECONDS * 1000 }),
  ).toString("base64url");
  const jar = await cookies();
  jar.set(COOKIE_NAME, `${payload}.${sign(payload)}`, {
    httpOnly: true, // JavaScript in the browser cannot read it
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function destroySession() {
  const jar = await cookies();
  jar.delete(COOKIE_NAME);
}

// Returns the logged-in user, or null if there is no valid session.
export async function getCurrentUser(): Promise<User | null> {
  const jar = await cookies();
  await io(); // tells Next.js that the current time is read below (the cookie expiry check)
  const value = jar.get(COOKIE_NAME)?.value;
  if (!value) return null;

  const [payload, signature] = value.split(".");
  if (!payload || !signature) return null;

  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (typeof data.userId !== "string" || data.exp < Date.now()) return null;
    const user = findUserById(data.userId);
    // A suspended user's old session stops working right away.
    return user && user.status === "active" ? user : null;
  } catch {
    return null;
  }
}

export function dashboardPath(role: Role): string {
  return `/${role}`;
}

// Use on pages every logged-in role can open (like the course pages).
export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/");
  if (user.forcePasswordChange) redirect("/change-password"); // the admin asked for a new password first
  return user;
}

// Use at the top of each dashboard page.
// Not logged in -> login page. Wrong role -> sent to their own dashboard.
export async function requireRole(role: Role): Promise<User> {
  const user = await requireUser();
  if (user.role !== role) redirect(dashboardPath(user.role));
  return user;
}
