"use client";
// Line chart of the graded scores, oldest first, with the pass mark as a dashed line.
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { TrendPoint } from "./metrics";

export default function ScoreTrendChart({ points, passMark }: { points: TrendPoint[]; passMark: number }) {
  const data = points.map((p, i) => ({ n: i + 1, label: p.label, percent: p.percent }));
  return (
    <div role="img" aria-label={`Score trend: ${points.map((p) => `${p.percent}%`).join(", ")}. Pass mark ${passMark}%.`} className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
          <XAxis dataKey="n" tick={{ fontSize: 12 }} label={{ value: "Graded work (oldest to newest)", position: "insideBottom", offset: -4, fontSize: 12 }} height={40} />
          <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12 }} width={44} />
          <Tooltip
            formatter={(value) => [`${value}%`, "Score"]}
            labelFormatter={(_, payload) => String(payload?.[0]?.payload?.label ?? "")}
          />
          <ReferenceLine y={passMark} stroke="var(--danger)" strokeDasharray="5 4" label={{ value: `Pass ${passMark}%`, position: "insideTopRight", fontSize: 11, fill: "#a81e22" }} />
          <Line type="monotone" dataKey="percent" stroke="var(--ink)" strokeWidth={2} dot={{ r: 4, fill: "#f47621", stroke: "var(--ink)" }} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
