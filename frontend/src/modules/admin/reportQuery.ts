// Turns the address (?type=...&q=...) of the Reports page into a safe query and runs it.
// The page and the CSV export both use this, so they always show the same rows.
import { enrolmentsReport, gradesReport, usersReport, type ReportTable } from "@/data/reports";
import { getSettings } from "@/data/settings";

export type ReportType = "users" | "enrolments" | "grades";
export const REPORT_TYPES: { key: ReportType; label: string }[] = [
  { key: "users", label: "Users" },
  { key: "enrolments", label: "Enrolments" },
  { key: "grades", label: "Submissions and grades" },
];

type Params = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const pick = (value: string, allowed: string[]) => (allowed.includes(value) ? value : "");

export function readReport(params: Params) {
  const type = (REPORT_TYPES.find((t) => t.key === first(params.type))?.key ?? "users") as ReportType;
  return {
    type,
    search: first(params.q).trim().slice(0, 100),
    role: pick(first(params.role), ["admin", "teacher", "student"]),
    status: pick(first(params.status), ["active", "suspended"]),
    courseId: Number.parseInt(first(params.course), 10) || 0,
    result: pick(first(params.result), ["graded", "waiting", "late", "passed", "failed"]),
  };
}
export type ReportQuery = ReturnType<typeof readReport>;

export function runReport(q: ReportQuery, limit: number): ReportTable {
  if (q.type === "enrolments") return enrolmentsReport({ search: q.search, courseId: q.courseId }, limit);
  if (q.type === "grades") return gradesReport({ search: q.search, courseId: q.courseId, result: q.result }, getSettings().passingPercentage, limit);
  return usersReport({ search: q.search, role: q.role, status: q.status }, limit);
}
