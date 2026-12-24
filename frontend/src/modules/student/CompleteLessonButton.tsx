"use client";
// "Mark complete" / "Completed" toggle next to a lesson.
import { useActionState } from "react";
import { setLessonCompleteAction } from "./actions";

export default function CompleteLessonButton({ lessonId, completed }: { lessonId: number; completed: boolean }) {
  const [state, action, pending] = useActionState(setLessonCompleteAction, {});
  return (
    <form action={action} className="flex items-center gap-2">
      <input type="hidden" name="lessonId" value={lessonId} />
      <input type="hidden" name="complete" value={completed ? "no" : "yes"} />
      {state.error && <span role="alert" className="text-xs text-accent-dark">{state.error}</span>}
      <button
        disabled={pending}
        aria-pressed={completed}
        className={`rounded-lg border px-3 py-1 text-xs font-semibold disabled:opacity-60 ${
          completed ? "border-green-300 bg-green-50 text-green-800" : "border-navy text-navy hover:bg-gray-50"
        }`}
      >
        {pending ? "Saving..." : completed ? "✓ Completed (undo)" : "Mark complete"}
      </button>
    </form>
  );
}
