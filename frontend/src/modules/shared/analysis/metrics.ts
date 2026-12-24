// Turns the recorded facts (from src/data/analysis.ts) into figures. Pure maths, no database here.
import type { StudentFacts } from "@/data/analysis";

export type TrendPoint = { label: string; percent: number };
export type SectionMetric = { course: string; section: string; completionPct: number | null; averageScorePct: number | null; gradedCount: number };
export type Metrics = {
  lessonsTotal: number;
  lessonsDone: number;
  completionPct: number | null; // null when there are no lessons
  dueAssignments: number; // due already, or submitted early
  submitted: number;
  submissionRatePct: number | null; // null when nothing is due yet
  lateCount: number;
  missingCount: number;
  missingTitles: string[];
  lateTitles: string[];
  gradedCount: number;
  averageScorePct: number | null; // null when nothing is graded
  trend: TrendPoint[]; // graded work, oldest first
  trendDropPoints: number | null; // earlier average minus latest average (positive = getting worse), null if too few scores
  sections: SectionMetric[];
  lastLoginAt: string | null;
  daysSinceLogin: number | null;
};

const round1 = (n: number) => Math.round(n * 10) / 10;
const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;

export function computeMetrics(facts: StudentFacts, now: Date, trendWindow: number): Metrics {
  const lessonsTotal = facts.sections.reduce((n, s) => n + s.lessonsTotal, 0);
  const lessonsDone = facts.sections.reduce((n, s) => n + s.lessonsDone, 0);

  // An assignment counts once its due time has passed, or as soon as the student has submitted it.
  const due = facts.assignments.filter((a) => new Date(a.dueAt) <= now || a.submittedAt !== null);
  const submittedList = due.filter((a) => a.submittedAt !== null);
  const missing = due.filter((a) => a.submittedAt === null);
  const late = submittedList.filter((a) => a.isLate);

  const graded = facts.assignments
    .filter((a) => a.marks !== null)
    .map((a) => ({ a, percent: (a.marks! * 100) / a.maxMarks, at: a.gradedAt ?? a.submittedAt ?? a.dueAt }))
    .sort((x, y) => x.at.localeCompare(y.at));
  const scores = graded.map((g) => g.percent);

  let trendDropPoints: number | null = null;
  if (scores.length >= 4) {
    const k = Math.min(trendWindow, Math.floor(scores.length / 2));
    trendDropPoints = round1(mean(scores.slice(-2 * k, -k)) - mean(scores.slice(-k)));
  }

  const sections: SectionMetric[] = facts.sections.map((s) => {
    const own = graded.filter((g) => g.a.sectionId === s.id).map((g) => g.percent);
    return {
      course: s.courseTitle,
      section: s.title,
      completionPct: s.lessonsTotal ? Math.round((s.lessonsDone * 100) / s.lessonsTotal) : null,
      averageScorePct: own.length ? round1(mean(own)) : null,
      gradedCount: own.length,
    };
  });
  const unlinked = graded.filter((g) => g.a.sectionId === null).map((g) => g.percent);
  if (unlinked.length) {
    sections.push({ course: "All courses", section: "Work not linked to a section", completionPct: null, averageScorePct: round1(mean(unlinked)), gradedCount: unlinked.length });
  }

  return {
    lessonsTotal,
    lessonsDone,
    completionPct: lessonsTotal ? Math.round((lessonsDone * 100) / lessonsTotal) : null,
    dueAssignments: due.length,
    submitted: submittedList.length,
    submissionRatePct: due.length ? Math.round((submittedList.length * 100) / due.length) : null,
    lateCount: late.length,
    missingCount: missing.length,
    missingTitles: missing.map((a) => a.title),
    lateTitles: late.map((a) => a.title),
    gradedCount: graded.length,
    averageScorePct: scores.length ? round1(mean(scores)) : null,
    trend: graded.map((g) => ({ label: g.a.title, percent: round1(g.percent) })),
    trendDropPoints,
    sections,
    lastLoginAt: facts.lastLoginAt,
    daysSinceLogin: facts.lastLoginAt ? Math.floor((now.getTime() - new Date(facts.lastLoginAt).getTime()) / 86_400_000) : null,
  };
}
