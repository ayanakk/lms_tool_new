// The AI summary. Works with any OpenAI-compatible API (OpenAI, Azure OpenAI proxies, Ollama, LM Studio, ...).
// Set these in frontend/.env.local (see .env.example):  AI_API_KEY, AI_MODEL, and optionally AI_API_BASE_URL.
// Only recorded figures are sent: no names, no emails, no ids. If it is not configured, the page says so.
import "server-only";
import type { Analysis } from "./access";

export function aiConfig(): { baseUrl: string; apiKey: string; model: string } | null {
  const apiKey = process.env.AI_API_KEY?.trim();
  const model = process.env.AI_MODEL?.trim();
  if (!apiKey || !model) return null;
  return { baseUrl: (process.env.AI_API_BASE_URL?.trim() || "https://api.openai.com/v1").replace(/\/+$/, ""), apiKey, model };
}

// Exactly what is sent to the AI service (apart from the fixed instructions). Course and section titles are included
// so that the revision suggestions can name the weak areas.
export function buildFigures(a: Analysis) {
  const m = a.metrics;
  return {
    status: a.result.status,
    reasons: a.result.reasons,
    passMarkPercent: a.passMark,
    lessonsCompleted: m.lessonsDone,
    lessonsTotal: m.lessonsTotal,
    lessonCompletionPercent: m.completionPct,
    assignmentsDue: m.dueAssignments,
    assignmentsSubmitted: m.submitted,
    submissionRatePercent: m.submissionRatePct,
    lateSubmissions: m.lateCount,
    missingAssignments: m.missingCount,
    gradedAssignmentsAndExams: m.gradedCount, // figures only: no exam names, no personal details
    averageScorePercent: m.averageScorePct,
    scoreTrendPercentOldestFirst: m.trend.map((t) => t.percent),
    daysSinceLastLogin: m.daysSinceLogin,
    sections: m.sections.map((s) => ({
      course: s.course,
      section: s.section,
      lessonCompletionPercent: s.completionPct,
      averageScorePercent: s.averageScorePct,
    })),
  };
}

const INSTRUCTIONS = `You help a teacher or student read a progress report of one student.
Use ONLY the figures in the JSON the user sends. Do not invent numbers, marks, topics, dates or causes. If a figure is null, it is not recorded: say so.
Write in plain, kind, simple English.
Answer in exactly two parts:
Summary: 3 to 4 sentences about how the student is doing, using the figures.
Revision suggestions: 3 to 5 short bullet points ("- ..."). Base them on the weakest sections (lowest score or lowest lesson completion), missing or late work, and the trend. Name the section titles from the JSON.`;

export async function requestSummary(a: Analysis): Promise<{ text: string; model: string } | { error: string }> {
  const config = aiConfig();
  if (!config) return { error: "not-configured" };
  try {
    const response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${config.apiKey}` },
      body: JSON.stringify({
        model: config.model,
        temperature: 0.3,
        max_tokens: 700,
        messages: [
          { role: "system", content: INSTRUCTIONS },
          { role: "user", content: JSON.stringify(buildFigures(a)) },
        ],
      }),
      signal: AbortSignal.timeout(40_000),
    });
    if (!response.ok) {
      console.error(`AI service error: HTTP ${response.status}. Check AI_API_KEY, AI_MODEL and AI_API_BASE_URL.`); // server log only
      return { error: "AI summary is not available yet." };
    }
    const data = (await response.json()) as { choices?: { message?: { content?: string } }[] };
    const text = data.choices?.[0]?.message?.content?.trim();
    if (!text) return { error: "AI summary is not available yet." };
    return { text: text.slice(0, 4000), model: config.model };
  } catch {
    console.error("Could not reach the AI service. Check AI_API_BASE_URL and the connection."); // server log only, never the key
    return { error: "AI summary is not available yet." };
  }
}
