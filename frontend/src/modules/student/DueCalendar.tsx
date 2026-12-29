"use client";
// A month calendar with previous / next buttons. Today and the days with an assignment due are highlighted;
// days with a live class have a red dot.
import { useState } from "react";

export default function DueCalendar({ today, dueDates, classDates = [] }: { today: string; dueDates: string[]; classDates?: string[] }) {
  const [shift, setShift] = useState(0); // months away from the current month

  const [year, month] = today.split("-").map(Number);
  // Plain calendar dates, worked out in UTC so the visitor's own time zone cannot move them.
  const first = new Date(Date.UTC(year, month - 1 + shift, 1));
  const blanks = (first.getUTCDay() + 6) % 7; // weeks start on Monday
  const length = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  const cells = Math.ceil((blanks + length) / 7) * 7;
  const days = Array.from({ length: cells }, (_, i) => new Date(first.getTime() + (i - blanks) * 86_400_000));
  const title = first.toLocaleDateString("en-GB", { timeZone: "UTC", month: "long", year: "numeric" });
  const button = "rounded-lg border border-gray-200 px-2.5 py-0.5 text-navy hover:border-accent hover:text-accent";

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <p className="font-semibold text-navy" aria-live="polite">{title}</p>
        <div className="flex gap-1">
          <button type="button" aria-label="Previous month" onClick={() => setShift(shift - 1)} className={button}>‹</button>
          <button type="button" aria-label="Next month" onClick={() => setShift(shift + 1)} className={button}>›</button>
        </div>
      </div>
      <div className="mt-2 grid grid-cols-7 gap-y-1 text-center text-xs">
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
          <span key={d} className="font-semibold text-gray-500">{d}</span>
        ))}
        {days.map((day) => {
          const iso = day.toISOString().slice(0, 10);
          const due = dueDates.includes(iso);
          const hasClass = classDates.includes(iso);
          const colour =
            iso === today ? "bg-navy font-bold text-white"
            : due ? "bg-orange/30 font-bold text-navy"
            : day.getUTCMonth() === first.getUTCMonth() ? "text-navy" : "text-gray-300";
          return (
            <span
              key={iso}
              aria-current={iso === today ? "date" : undefined}
              title={[due && "Assignment due", hasClass && "Live class"].filter(Boolean).join(", ") || undefined}
              // A ring marks a due date that is also today.
              className={`relative mx-auto flex h-7 w-7 items-center justify-center rounded-lg ${colour} ${due && iso === today ? "ring-2 ring-orange" : ""}`}
            >
              {day.getUTCDate()}
              {due && <span className="sr-only"> assignment due</span>}
              {hasClass && (
                <>
                  <span aria-hidden="true" className="absolute bottom-0.5 h-1.5 w-1.5 rounded-full bg-accent" />
                  <span className="sr-only"> live class</span>
                </>
              )}
            </span>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-gray-500">Dark: today · Orange: assignment due · Red dot: live class</p>
    </div>
  );
}
