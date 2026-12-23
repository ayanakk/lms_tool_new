"use client";
import { useActionState } from "react";
import { gradeSubmissionAction } from "./actions";
import { buttonClass, FormMessage, inputClass } from "@/modules/shared/components/formParts";

export default function GradeForm({
  submissionId,
  maxMarks,
  marks,
  feedback,
}: {
  submissionId: number;
  maxMarks: number;
  marks: number | null;
  feedback: string | null;
}) {
  const [state, action, pending] = useActionState(gradeSubmissionAction, {});

  return (
    <form action={action} className="mt-3 space-y-3">
      <input type="hidden" name="submissionId" value={submissionId} />
      <div className="grid gap-3 sm:grid-cols-[10rem_1fr]">
        <div>
          <label className="mb-1 block text-sm font-medium text-navy">Marks (0 to {maxMarks})</label>
          <input name="marks" type="number" min={0} max={maxMarks} step="any" required defaultValue={marks ?? ""} className={inputClass} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-navy">Feedback (optional)</label>
          <textarea name="feedback" rows={2} maxLength={2000} defaultValue={feedback ?? ""} className={inputClass} />
        </div>
      </div>
      <FormMessage state={state} />
      <button disabled={pending} className={buttonClass}>
        {pending ? "Saving..." : marks === null ? "Save marks" : "Update marks"}
      </button>
    </form>
  );
}
