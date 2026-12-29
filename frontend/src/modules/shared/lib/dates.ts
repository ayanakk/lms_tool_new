// Due dates are entered and shown in India time (IST, UTC+05:30, no daylight saving).
// In the database they are stored as UTC.

// "2026-12-30T17:00" (typed by the teacher, India time) -> "2026-12-30T11:30:00.000Z"
export function istInputToUtc(value: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const date = new Date(`${value}:00+05:30`);
  return isNaN(date.getTime()) ? null : date.toISOString();
}

// "2026-12-30T11:30:00.000Z" -> "30 Dec 2026" (date only, India time)
export function formatDateIST(utcIso: string): string {
  return new Date(utcIso).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" });
}

// "2026-12-30T11:30:00.000Z" -> "30 Dec 2026, 5:00 pm IST"
export function formatIST(utcIso: string): string {
  const text = new Date(utcIso).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  return `${text} IST`;
}

// ---------- plain dates (YYYY-MM-DD, no time): date of birth, exam date ----------

// Today's date in India time, e.g. "2026-12-24".
export function todayIST(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

// True for a real calendar date like "2026-02-28" (not "2026-02-30" and not "28/02/2026").
export function isRealDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;
}

// "2026-12-30" -> "30 Dec 2026"
export function formatPlainDate(value: string): string {
  return formatDateIST(new Date(`${value}T12:00:00+05:30`).toISOString());
}

// "Good morning, Asha", by the time of day in India. Used on the student and teacher dashboards.
export function greetingFor(name: string, now = new Date()): string {
  const hour = Number(now.toLocaleString("en-GB", { timeZone: "Asia/Kolkata", hour: "numeric", hourCycle: "h23" }));
  const part = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";
  return `Good ${part}, ${name.replace(/^\[DEMO\]\s*/, "").split(" ")[0]}`;
}
