"use client";
// Enrol every student of the batch in every course of the batch (asks "are you sure?" first).
import { useActionState } from "react";
import { buttonClass, FormMessage } from "@/modules/shared/components/formParts";
import { enrolBatchAction } from "./batchActions";

export default function EnrolBatchForm({ batchId, students, courses }: { batchId: number; students: number; courses: number }) {
  const [state, action, pending] = useActionState(enrolBatchAction, {});
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="batchId" value={batchId} />
      <details className="rounded-lg border border-accent/40 p-3">
        <summary className="cursor-pointer text-sm font-semibold text-accent-dark">Enrol whole batch...</summary>
        <p className="mt-3 text-sm text-navy">
          Enrol all {students} student{students === 1 ? "" : "s"} in all {courses} course{courses === 1 ? "" : "s"} of this batch?
          Students who are already enrolled are skipped.
        </p>
        <button disabled={pending} className={`${buttonClass} mt-3`}>{pending ? "Enrolling..." : "Yes, enrol the whole batch"}</button>
      </details>
      <FormMessage state={state} />
    </form>
  );
}
