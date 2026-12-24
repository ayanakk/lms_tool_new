// Who may see whose analysis, and the filters. Checked on the server for every page and action.
//   student: only themselves        teacher: only students of their own courses        admin: everyone
import "server-only";
import { getCoursesForUser, listEnrolledCourseIds } from "@/data/courses";
import { getStudentFacts, isStudent } from "@/data/analysis";
import { getSettings } from "@/data/settings";
import type { User } from "@/data/users";
import { istInputToUtc } from "@/modules/shared/lib/dates";
import { ANALYSIS_CONFIG } from "./config";
import { computeMetrics, type Metrics } from "./metrics";
import { computeStatus, type StatusResult } from "./status";

type Params = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export type Filters = { courseId: number; batchId: number; from: string; to: string }; // from / to: YYYY-MM-DD (India date)

export function readFilters(params: Params): Filters {
  const date = (v: string) => (/^\d{4}-\d{2}-\d{2}$/.test(v) && istInputToUtc(`${v}T00:00`) ? v : "");
  return {
    courseId: Number.parseInt(first(params.course), 10) || 0,
    batchId: Number.parseInt(first(params.batch), 10) || 0,
    from: date(first(params.from)),
    to: date(first(params.to)),
  };
}

// The date filter applies to the assignments' DUE dates (whole days, India time).
function dueRange(f: Filters): { from?: string; to?: string } {
  const range: { from?: string; to?: string } = {};
  if (f.from) range.from = istInputToUtc(`${f.from}T00:00`) ?? undefined;
  if (f.to) {
    const next = new Date(`${f.to}T00:00:00+05:30`);
    next.setDate(next.getDate() + 1);
    range.to = next.toISOString();
  }
  return range;
}

// The courses of this viewer that the student is enrolled in (narrowed by the course filter). null = not allowed.
export function courseIdsFor(viewer: User, studentId: string, filters: Filters): number[] | null {
  if (viewer.role === "student" && viewer.id !== studentId) return null;
  if (!isStudent(studentId)) return null;
  const mine = new Set(getCoursesForUser(viewer).map((c) => c.id)); // teacher: own courses, student: active enrolled, admin: all
  const enrolled = listEnrolledCourseIds(studentId).filter((id) => mine.has(id));
  if (viewer.role === "teacher" && enrolled.length === 0) return null; // not this teacher's student
  return filters.courseId ? enrolled.filter((id) => id === filters.courseId) : enrolled;
}

export type Analysis = { courseIds: number[]; metrics: Metrics; result: StatusResult; passMark: number; scopeKey: string };

export function analyse(viewer: User, studentId: string, filters: Filters, now = new Date()): Analysis | null {
  const courseIds = courseIdsFor(viewer, studentId, filters);
  if (!courseIds) return null;
  const range = dueRange(filters);
  const examRange = { from: filters.from || undefined, to: filters.to || undefined }; // exams have plain dates, no time
  const metrics = computeMetrics(getStudentFacts(studentId, courseIds, range, examRange), now, ANALYSIS_CONFIG.trend.window);
  const passMark = getSettings().passingPercentage;
  const scopeKey = `${[...courseIds].sort((a, b) => a - b).join(",")}|${filters.from}|${filters.to}`;
  return { courseIds, metrics, result: computeStatus(metrics, passMark), passMark, scopeKey };
}
