"use client";
import { useActionState } from "react";
import { buttonClass, FormMessage } from "@/modules/shared/components/formParts";
import { generateSummaryAction } from "./actions";

export default function GenerateSummaryForm({ studentId, course, from, to, label }: { studentId: string; course: number; from: string; to: string; label: string }) {
  const [state, action, pending] = useActionState(generateSummaryAction, {});
  return (
    <form action={action} className="mt-3 space-y-2">
      <input type="hidden" name="studentId" value={studentId} />
      <input type="hidden" name="course" value={course || ""} />
      <input type="hidden" name="from" value={from} />
      <input type="hidden" name="to" value={to} />
      <FormMessage state={state} />
      <button disabled={pending} className={buttonClass}>{pending ? "Asking the AI service..." : label}</button>
    </form>
  );
}
