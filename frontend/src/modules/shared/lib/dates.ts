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
