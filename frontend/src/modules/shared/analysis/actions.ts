"use server";
// Generates (or refreshes) the AI summary of one student. The figures are recomputed here on the server, after the same
// access check as the page, so the browser can never choose what is sent or whose data is read.
import { getStoredSummary, saveSummary } from "@/data/analysis";
import { logActivity } from "@/data/activity";
import { NOT_ALLOWED, refreshPages, text } from "@/modules/shared/lib/actionHelpers";
import type { ActionState } from "@/modules/shared/lib/actionState";
import { getCurrentUser } from "@/modules/shared/lib/session";
import { analyse, readFilters } from "./access";
import { aiConfig, requestSummary } from "./ai";

const MIN_SECONDS_BETWEEN = 30; // stops repeated clicks from costing money

export async function generateSummaryAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const viewer = await getCurrentUser();
  if (!viewer || viewer.forcePasswordChange) return NOT_ALLOWED;

  const studentId = text(formData, "studentId");
  const filters = readFilters({ course: text(formData, "course"), from: text(formData, "from"), to: text(formData, "to") });
  const analysis = analyse(viewer, studentId, filters);
  if (!analysis) return NOT_ALLOWED;

  if (!aiConfig()) return { error: "The AI summary is not set up. An administrator must add AI_API_KEY and AI_MODEL to .env.local." };
  if (analysis.result.status === "Not Enough Data") return { error: "There is not enough recorded work yet for a summary." };

  const old = getStoredSummary(studentId, analysis.scopeKey);
  if (old && Date.now() - new Date(old.createdAt).getTime() < MIN_SECONDS_BETWEEN * 1000) {
    return { error: "A summary was made a moment ago. Please wait a little before asking again." };
  }

  const answer = await requestSummary(analysis);
  if ("error" in answer) return { error: answer.error };

  saveSummary(studentId, analysis.scopeKey, answer.text, answer.model);
  logActivity(viewer, "AI summary generated", viewer.role === "student" ? "For own progress" : "For a student"); // no figures, no names
  refreshPages();
  return { success: "Summary created." };
}
