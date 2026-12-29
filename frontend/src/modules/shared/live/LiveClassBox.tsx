// The "Live classes" box on the course page. Students see current and coming classes; teacher and admin also see ended ones.
import type { ReactNode } from "react";
import { listLiveClasses, type LiveClass } from "@/data/liveClasses";
import JoinButton from "./JoinButton";
import { classTimes, dayLabel, istDay, istTime, providerName } from "./rules";

export default function LiveClassBox({
  courseId,
  showEnded,
  addForm,
  editor,
}: {
  courseId: number;
  showEnded: boolean;
  addForm?: ReactNode; // teacher only
  editor?: (c: LiveClass) => ReactNode; // teacher only: edit and remove
}) {
  const now = new Date().getTime();
  const all = listLiveClasses([courseId]);
  const current = all.filter((c) => classTimes(c).endsAt > now);
  const ended = all.filter((c) => classTimes(c).endsAt <= now).reverse(); // newest first
  const shown = showEnded ? [...current, ...ended] : current;

  return (
    <section className="mt-6 rounded-2xl border-2 border-orange bg-white p-5 shadow">
      <h2 className="text-lg font-bold text-navy">Live classes</h2>
      {shown.length === 0 ? (
        <p className="mt-2 rounded-lg border border-dashed border-gray-200 px-3 py-2 text-sm text-gray-500">No live classes scheduled.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {shown.map((c) => {
            const { start, opensAt, endsAt } = classTimes(c);
            const today = istDay(start) === istDay(now) && endsAt > now;
            return (
              <li key={c.id} className={`rounded-xl p-4 ${today ? "bg-accent/10" : "bg-gray-100"}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 break-words">
                    <p className="font-semibold text-navy">{c.title}</p>
                    <p className="text-sm text-gray-600">
                      {dayLabel(start, now)} · {istTime(start)} · {c.minutes} min · {providerName(c.link)}
                    </p>
                  </div>
                  <JoinButton classId={c.id} opensAt={opensAt} endsAt={endsAt} serverNow={now} />
                </div>
                {editor?.(c)}
              </li>
            );
          })}
        </ul>
      )}
      {addForm}
    </section>
  );
}
