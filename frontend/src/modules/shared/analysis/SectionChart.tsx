"use client";
// Bar chart per section: average score and lesson completion (both in percent).
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { SectionMetric } from "./metrics";

export default function SectionChart({ sections }: { sections: SectionMetric[] }) {
  const data = sections.map((s, i) => ({
    name: `S${i + 1}`,
    full: `${s.course}: ${s.section}`,
    score: s.averageScorePct,
    completion: s.completionPct,
  }));
  return (
    <div role="img" aria-label="Average score and lesson completion for each section. The table below has the same figures." className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12 }} width={44} />
          <Tooltip labelFormatter={(_, payload) => String(payload?.[0]?.payload?.full ?? "")} formatter={(value) => `${value}%`} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="score" name="Average score" fill="var(--ink)" isAnimationActive={false} />
          <Bar dataKey="completion" name="Lessons complete" fill="#f47621" isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
