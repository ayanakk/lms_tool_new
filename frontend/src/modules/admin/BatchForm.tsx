"use client";
// One form for "Create batch" and "Edit batch" (edit when a `batch` is given).
import { useActionState } from "react";
import { buttonClass, FormMessage, inputClass } from "@/modules/shared/components/formParts";
import { createBatchAction, updateBatchAction } from "./batchActions";

export default function BatchForm({ batch }: { batch?: { id: number; name: string; status: string } }) {
  const editing = !!batch;
  const [state, action, pending] = useActionState(editing ? updateBatchAction : createBatchAction, {});
  const v = state.values ?? {};

  return (
    <form action={action} className="space-y-4">
      {batch && <input type="hidden" name="batchId" value={batch.id} />}
      <div className="sm:w-1/2">
        <label htmlFor="name" className="mb-1 block text-sm font-medium text-navy">Batch name</label>
        <input id="name" name="name" required maxLength={100} defaultValue={v.name ?? batch?.name ?? ""} className={inputClass} />
      </div>
      {batch && (
        <div className="sm:w-1/2">
          <label htmlFor="status" className="mb-1 block text-sm font-medium text-navy">Status</label>
          <select id="status" name="status" key={`st-${v.status ?? ""}`} defaultValue={v.status ?? batch.status} className={inputClass}>
            <option value="active">Active</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      )}
      <FormMessage state={state} />
      <button disabled={pending} className={buttonClass}>
        {pending ? "Saving..." : editing ? "Save changes" : "Create batch"}
      </button>
    </form>
  );
}
