"use client";
// "Mark complete" / "Completed" toggle next to a lesson.
import { useActionState } from "react";
import { setLessonCompleteAction } from "./actions";
import { buttonStyle } from "@/modules/shared/components/formStyles";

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
        // Green once completed, so it reads as a state; otherwise a normal button.
        className={completed ? "rounded-lg border border-green-300 bg-green-50 px-3 py-1 text-xs font-semibold text-green-800 disabled:opacity-60" : buttonStyle("normal", true)}
      >
        {pending ? "Saving..." : completed ? "✓ Completed (undo)" : "Mark complete"}
      </button>
    </form>
  );
}
