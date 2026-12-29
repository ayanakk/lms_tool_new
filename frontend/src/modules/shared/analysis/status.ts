// Chooses the status and writes the reasons. The thresholds are in config.ts, never here.
import { ANALYSIS_CONFIG as C } from "./config";
import type { Metrics } from "./metrics";

export type AnalysisStatus = "On Track" | "Needs Attention" | "At Risk" | "Not Enough Data";
export type StatusResult = { status: AnalysisStatus; reasons: string[] };

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function computeStatus(m: Metrics, passMark: number): StatusResult {
  // 1. Not enough recorded work: say what is needed, never guess.
  if (m.dueAssignments < C.minDueAssignments || m.gradedCount < C.minGradedWork) {
    const isAre = (n: number) => (n === 1 ? "is" : "are");
    const due = `${plural(C.minDueAssignments, "assignment")} ${isAre(C.minDueAssignments)} due`;
    const graded = `${plural(C.minGradedWork, "piece")} of work ${isAre(C.minGradedWork)} graded`;
    return { status: "Not Enough Data", reasons: [`The status will appear after ${due} and ${graded}.`] };
  }

  const risk: string[] = [];
  const attention: string[] = [];

  if (m.averageScorePct !== null) {
    if (m.averageScorePct < passMark) risk.push(`Average score ${m.averageScorePct}% is below the pass mark of ${passMark}%.`);
    else if (m.averageScorePct < passMark + C.scoreMarginAbovePass)
      attention.push(`Average score ${m.averageScorePct}% is only ${round(m.averageScorePct - passMark)} points above the pass mark of ${passMark}%.`);
  }
  if (m.submissionRatePct !== null) {
    if (m.submissionRatePct < C.submissionRate.atRiskBelow) risk.push(`Submission rate ${m.submissionRatePct}% is below ${C.submissionRate.atRiskBelow}%.`);
    else if (m.submissionRatePct < C.submissionRate.needsAttentionBelow)
      attention.push(`Submission rate ${m.submissionRatePct}% is below ${C.submissionRate.needsAttentionBelow}%.`);
  }
  if (m.missingCount >= C.missing.atRiskAtLeast) risk.push(`${plural(m.missingCount, "assignment")} missing (${C.missing.atRiskAtLeast} or more).`);
  else if (m.missingCount >= C.missing.needsAttentionAtLeast) attention.push(`${plural(m.missingCount, "assignment")} missing.`);
  if (m.lateCount >= C.late.needsAttentionAtLeast) attention.push(`${plural(m.lateCount, "late submission")}.`);
  if (m.completionPct !== null && m.completionPct < C.completion.needsAttentionBelow)
    attention.push(`Only ${m.completionPct}% of lessons are marked complete (${m.lessonsDone} of ${m.lessonsTotal}).`);
  if (m.trendDropPoints !== null && m.trendDropPoints >= C.trend.dropPoints)
    attention.push(`Recent scores are ${m.trendDropPoints} points lower than the scores before them.`);
  if (m.daysSinceLogin !== null && m.daysSinceLogin >= C.inactiveDays) attention.push(`No login for ${m.daysSinceLogin} days.`);

  if (risk.length) return { status: "At Risk", reasons: [...risk, ...attention] };
  if (attention.length) return { status: "Needs Attention", reasons: attention };

  const good = [`Average score ${m.averageScorePct}% (pass mark ${passMark}%).`];
  if (m.submissionRatePct !== null) good.push(`Submission rate ${m.submissionRatePct}%, no missing work.`);
  if (m.completionPct !== null) good.push(`${m.completionPct}% of lessons complete.`);
  return { status: "On Track", reasons: good };
}

const round = (n: number) => Math.round(n * 10) / 10;

export const STATUS_ORDER: Record<AnalysisStatus, number> = { "At Risk": 0, "Needs Attention": 1, "Not Enough Data": 2, "On Track": 3 };
