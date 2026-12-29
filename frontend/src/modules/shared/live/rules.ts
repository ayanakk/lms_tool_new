// The rules for live classes in one place: when Join works, and how a class time is written (India time).
import type { LiveClass } from "@/data/liveClasses";

const OPENS_MINUTES_BEFORE = 10;

export function classTimes(c: LiveClass) {
  const start = Date.parse(c.startsAt);
  return { start, opensAt: start - OPENS_MINUTES_BEFORE * 60_000, endsAt: start + c.minutes * 60_000 };
}

export const istDay = (ms: number) => new Date(ms).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }); // YYYY-MM-DD

// "6:00 pm"
export const istTime = (ms: number) => new Date(ms).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", hour12: true });

// "Today" or "Sat 2 Jan"
export function dayLabel(ms: number, now: number) {
  if (istDay(ms) === istDay(now)) return "Today";
  return new Date(ms).toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", weekday: "short", day: "numeric", month: "short" }).replace(",", "");
}

export const providerName = (link: string) => (new URL(link).hostname === "meet.google.com" ? "Google Meet" : "Zoom");
