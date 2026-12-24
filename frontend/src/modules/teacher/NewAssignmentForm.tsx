"use client";
import { useActionState, useEffect, useRef } from "react";
import { createAssignmentAction } from "./actions";
import { buttonClass, FormMessage, inputClass } from "@/modules/shared/components/formParts";

export default function NewAssignmentForm({ courseId, sections }: { courseId: number; sections: { id: number; title: string }[] }) {
  const [state, action, pending] = useActionState(createAssignmentAction, {});
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.success) form.current?.reset();
  }, [state]);

  return (
    <details className="mt-4 rounded-lg border border-gray-200 p-3">
      <summary className="cursor-pointer text-sm font-semibold text-navy">Create a new assignment</summary>
      <form ref={form} action={action} className="mt-3 space-y-3">
        <input type="hidden" name="courseId" value={courseId} />
        <div>
          <label htmlFor="title" className="mb-1 block text-sm font-medium text-navy">Title</label>
          <input id="title" name="title" required maxLength={120} className={inputClass} />
        </div>
        <div>
          <label htmlFor="instructions" className="mb-1 block text-sm font-medium text-navy">Instructions</label>
          <textarea id="instructions" name="instructions" required rows={4} maxLength={5000} className={inputClass} />
        </div>
        <div className="sm:w-1/2">
          <label htmlFor="sectionId" className="mb-1 block text-sm font-medium text-navy">Section (optional, used for section-wise performance)</label>
          <select id="sectionId" name="sectionId" defaultValue="" className={inputClass}>
            <option value="">Not linked to a section</option>
            {sections.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
          </select>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="dueAt" className="mb-1 block text-sm font-medium text-navy">Due date and time (India time, IST)</label>
            <input id="dueAt" name="dueAt" type="datetime-local" required className={inputClass} />
          </div>
          <div>
            <label htmlFor="maxMarks" className="mb-1 block text-sm font-medium text-navy">Maximum marks</label>
            <input id="maxMarks" name="maxMarks" type="number" min={1} max={1000} step={1} required className={inputClass} />
          </div>
        </div>
        <FormMessage state={state} />
        <button disabled={pending} className={buttonClass}>
          {pending ? "Creating..." : "Create assignment"}
        </button>
      </form>
    </details>
  );
}
